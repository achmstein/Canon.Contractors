using Canon.Contractors.Domain.Common;
using Canon.Contractors.Domain.Settings;
using Canon.Contractors.Domain.Sites;

namespace Canon.Contractors.Domain.UnitTests;

/// <summary>
/// Each stage falls due on its own condition: 60% once the site exists, 80% on hand-over,
/// 90% two months after 80% is paid, 100% once our money arrives from Japan.
/// </summary>
public class StageConditionsTests
{
    private static readonly DateOnly Day = new(2026, 3, 10);
    private static readonly SystemSettings Settings = new();

    private static Site NewSite() => new() { Name = "Site", FinalInvoice = 100_000m };

    private static Site PaidUpTo(Stage last, DateOnly on)
    {
        var site = NewSite();
        site.IsDelivered = true;
        foreach (var stage in Site.Stages.Where(s => s <= last))
            site.RestorePayment(stage, PaymentStatus.Paid, null, on);
        return site;
    }

    private static SiteMetrics Metrics(Site site, DateOnly today) => SiteCalculator.Calculate(site, Settings, today);

    [Test]
    public void Stage60_IsDueAsSoonAsTheSiteExists()
    {
        var site = NewSite();

        site.BlockerFor(Stage.S60, Day).ShouldBe(StageBlocker.None);
        Metrics(site, Day).Alerts.ShouldContain(SiteAlert.ChequeDue);
        Should.NotThrow(() => site.RequestCheque(Stage.S60, Day));
    }

    [Test]
    public void Stage80_WaitsForHandOver()
    {
        var site = PaidUpTo(Stage.S60, Day);
        site.IsDelivered = false;

        site.BlockerFor(Stage.S80, Day).ShouldBe(StageBlocker.NotDelivered);
        Metrics(site, Day).Alerts.ShouldNotContain(SiteAlert.ChequeDue);
        Should.Throw<DomainException>(() => site.RequestCheque(Stage.S80, Day)).Code.ShouldBe("NotDelivered");
        Should.Throw<DomainException>(() => site.RecordPayment(Stage.S80, Day, null)).Code.ShouldBe("NotDelivered");

        site.IsDelivered = true;

        Metrics(site, Day).Alerts.ShouldContain(SiteAlert.ChequeDue);
        Should.NotThrow(() => site.RequestCheque(Stage.S80, Day));
    }

    [Test]
    public void Stage90_WaitsTwoMonthsAfter80IsPaid()
    {
        var site = PaidUpTo(Stage.S80, Day);
        var due = new DateOnly(2026, 5, 10);

        site.DueOn(Stage.S90).ShouldBe(due);
        site.BlockerFor(Stage.S90, due.AddDays(-1)).ShouldBe(StageBlocker.WaitingPeriod);
        Metrics(site, due.AddDays(-1)).Tranches.Single(t => t.Stage == Stage.S90).DueOn.ShouldBe(due);
        Metrics(site, due.AddDays(-1)).Alerts.ShouldNotContain(SiteAlert.ChequeDue);
        Should.Throw<DomainException>(() => site.RequestCheque(Stage.S90, due.AddDays(-1))).Code.ShouldBe("WaitingPeriod");

        Metrics(site, due).Alerts.ShouldContain(SiteAlert.ChequeDue);
        Should.NotThrow(() => site.RequestCheque(Stage.S90, due));
    }

    [Test]
    public void Stage100_WaitsForTheMoneyFromJapan()
    {
        var site = PaidUpTo(Stage.S90, Day);

        site.BlockerFor(Stage.S100, Day).ShouldBe(StageBlocker.FundsNotReceived);
        Should.Throw<DomainException>(() => site.RequestCheque(Stage.S100, Day)).Code.ShouldBe("FundsNotReceived");

        site.FundsReceivedOn = Day;

        Metrics(site, Day).Alerts.ShouldContain(SiteAlert.ChequeDue);
        Should.NotThrow(() => site.RequestCheque(Stage.S100, Day));
    }

    [Test]
    public void AChequeAlreadyRequested_CanStillBePaid_IfItsConditionIsLaterUnset()
    {
        var site = PaidUpTo(Stage.S60, Day);
        site.RequestCheque(Stage.S80, Day);
        site.IsDelivered = false;

        Should.NotThrow(() => site.RecordPayment(Stage.S80, Day, "123"));
    }

    [Test]
    public void ALaterStage_IsBlockedByTheUnpaidOneBeforeIt()
    {
        var site = NewSite();
        site.IsDelivered = true;

        site.BlockerFor(Stage.S80, Day).ShouldBe(StageBlocker.EarlierStageUnpaid);
    }
}
