using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Canon.Contractors.Infrastructure.Data.Migrations;

/// <inheritdoc />
public partial class _20261216143605_PaymentsPerStage : Migration
{
    /// <summary>
    /// One cheque per stage. A stage date in the old model was the day that stage's cheque was paid;
    /// on a site marked "cheque requested", the latest date was the request instead. The site-level
    /// status and cheque number give way to each stage's own status, dates and cheque number.
    /// </summary>
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(name: "Payment60_Status", table: "Sites", type: "TEXT", maxLength: 20, nullable: false, defaultValue: "NotRequested");
        migrationBuilder.AddColumn<DateOnly>(name: "Payment60_RequestedOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Payment60_PaidOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<string>(name: "Payment60_ChequeNumber", table: "Sites", type: "TEXT", maxLength: 100, nullable: true);
        migrationBuilder.AddColumn<string>(name: "Payment80_Status", table: "Sites", type: "TEXT", maxLength: 20, nullable: false, defaultValue: "NotRequested");
        migrationBuilder.AddColumn<DateOnly>(name: "Payment80_RequestedOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Payment80_PaidOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<string>(name: "Payment80_ChequeNumber", table: "Sites", type: "TEXT", maxLength: 100, nullable: true);
        migrationBuilder.AddColumn<string>(name: "Payment90_Status", table: "Sites", type: "TEXT", maxLength: 20, nullable: false, defaultValue: "NotRequested");
        migrationBuilder.AddColumn<DateOnly>(name: "Payment90_RequestedOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Payment90_PaidOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<string>(name: "Payment90_ChequeNumber", table: "Sites", type: "TEXT", maxLength: 100, nullable: true);
        migrationBuilder.AddColumn<string>(name: "Payment100_Status", table: "Sites", type: "TEXT", maxLength: 20, nullable: false, defaultValue: "NotRequested");
        migrationBuilder.AddColumn<DateOnly>(name: "Payment100_RequestedOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Payment100_PaidOn", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<string>(name: "Payment100_ChequeNumber", table: "Sites", type: "TEXT", maxLength: 100, nullable: true);
        migrationBuilder.AddColumn<int>(name: "NoProgressDays", table: "Settings", type: "INTEGER", nullable: false, defaultValue: 90);
        migrationBuilder.AddColumn<int>(name: "ChequeOverdueDays", table: "Settings", type: "INTEGER", nullable: false, defaultValue: 30);

        migrationBuilder.Sql("UPDATE Settings SET NoProgressDays = LateThresholdDays;");
        // A stage date (or a stage switched to paid) is a paid cheque.
        migrationBuilder.Sql("UPDATE Sites SET Payment60_Status = 'Paid', Payment60_PaidOn = COALESCE(Paid60On, Stage60Date) WHERE Stage60Date IS NOT NULL OR Paid60 = 1;");
        migrationBuilder.Sql("UPDATE Sites SET Payment80_Status = 'Paid', Payment80_PaidOn = COALESCE(Paid80On, Stage80Date) WHERE Stage80Date IS NOT NULL OR Paid80 = 1;");
        migrationBuilder.Sql("UPDATE Sites SET Payment90_Status = 'Paid', Payment90_PaidOn = COALESCE(Paid90On, Stage90Date) WHERE Stage90Date IS NOT NULL OR Paid90 = 1;");
        migrationBuilder.Sql("UPDATE Sites SET Payment100_Status = 'Paid', Payment100_PaidOn = COALESCE(Paid100On, Stage100Date) WHERE Stage100Date IS NOT NULL OR Paid100 = 1;");
        // "Cheque requested" marked the latest dated stage: that date was the request, and it is not paid yet.
        migrationBuilder.Sql("UPDATE Sites SET Payment100_Status = 'Requested', Payment100_RequestedOn = Stage100Date, Payment100_PaidOn = NULL WHERE Status = 'ChequeRequested' AND Stage100Date IS NOT NULL AND Paid100 = 0;");
        migrationBuilder.Sql("UPDATE Sites SET Payment90_Status = 'Requested', Payment90_RequestedOn = Stage90Date, Payment90_PaidOn = NULL WHERE Status = 'ChequeRequested' AND Stage100Date IS NULL AND Stage90Date IS NOT NULL AND Paid90 = 0;");
        migrationBuilder.Sql("UPDATE Sites SET Payment80_Status = 'Requested', Payment80_RequestedOn = Stage80Date, Payment80_PaidOn = NULL WHERE Status = 'ChequeRequested' AND Stage90Date IS NULL AND Stage100Date IS NULL AND Stage80Date IS NOT NULL AND Paid80 = 0;");
        migrationBuilder.Sql("UPDATE Sites SET Payment60_Status = 'Requested', Payment60_RequestedOn = Stage60Date, Payment60_PaidOn = NULL WHERE Status = 'ChequeRequested' AND Stage80Date IS NULL AND Stage90Date IS NULL AND Stage100Date IS NULL AND Stage60Date IS NOT NULL AND Paid60 = 0;");
        // The site-level cheque number and date have no single stage to belong to: keep them in the notes.
        migrationBuilder.Sql("UPDATE Sites SET Notes = COALESCE(Notes || char(10), '') || 'شيك: ' || ChequeNumber || COALESCE(' بتاريخ ' || ChequeDate, '') WHERE ChequeNumber IS NOT NULL AND ChequeNumber <> '';");

        migrationBuilder.DropColumn(name: "Status", table: "Sites");
        migrationBuilder.DropColumn(name: "ChequeNumber", table: "Sites");
        migrationBuilder.DropColumn(name: "ChequeDate", table: "Sites");
        migrationBuilder.DropColumn(name: "Stage60Date", table: "Sites");
        migrationBuilder.DropColumn(name: "Stage80Date", table: "Sites");
        migrationBuilder.DropColumn(name: "Stage90Date", table: "Sites");
        migrationBuilder.DropColumn(name: "Stage100Date", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid60", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid80", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid90", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid100", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid60On", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid80On", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid90On", table: "Sites");
        migrationBuilder.DropColumn(name: "Paid100On", table: "Sites");
        migrationBuilder.DropColumn(name: "LateThresholdDays", table: "Settings");
        migrationBuilder.DropColumn(name: "DeductAcAndLeadGlass", table: "Settings");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(name: "Status", table: "Sites", type: "TEXT", maxLength: 30, nullable: false, defaultValue: "NotSet");
        migrationBuilder.AddColumn<string>(name: "ChequeNumber", table: "Sites", type: "TEXT", maxLength: 100, nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "ChequeDate", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Stage60Date", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<bool>(name: "Paid60", table: "Sites", type: "INTEGER", nullable: false, defaultValue: false);
        migrationBuilder.AddColumn<DateOnly>(name: "Paid60On", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Stage80Date", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<bool>(name: "Paid80", table: "Sites", type: "INTEGER", nullable: false, defaultValue: false);
        migrationBuilder.AddColumn<DateOnly>(name: "Paid80On", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Stage90Date", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<bool>(name: "Paid90", table: "Sites", type: "INTEGER", nullable: false, defaultValue: false);
        migrationBuilder.AddColumn<DateOnly>(name: "Paid90On", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<DateOnly>(name: "Stage100Date", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<bool>(name: "Paid100", table: "Sites", type: "INTEGER", nullable: false, defaultValue: false);
        migrationBuilder.AddColumn<DateOnly>(name: "Paid100On", table: "Sites", type: "TEXT", nullable: true);
        migrationBuilder.AddColumn<int>(name: "LateThresholdDays", table: "Settings", type: "INTEGER", nullable: false, defaultValue: 90);
        migrationBuilder.AddColumn<bool>(name: "DeductAcAndLeadGlass", table: "Settings", type: "INTEGER", nullable: false, defaultValue: false);
        migrationBuilder.Sql("UPDATE Settings SET LateThresholdDays = NoProgressDays;");
        migrationBuilder.Sql("UPDATE Sites SET Stage60Date = COALESCE(Payment60_PaidOn, Payment60_RequestedOn) WHERE Payment60_Status <> 'NotRequested';");
        migrationBuilder.Sql("UPDATE Sites SET Status = 'ChequeRequested' WHERE Payment60_Status = 'Requested';");
        migrationBuilder.Sql("UPDATE Sites SET Stage80Date = COALESCE(Payment80_PaidOn, Payment80_RequestedOn) WHERE Payment80_Status <> 'NotRequested';");
        migrationBuilder.Sql("UPDATE Sites SET Status = 'ChequeRequested' WHERE Payment80_Status = 'Requested';");
        migrationBuilder.Sql("UPDATE Sites SET Stage90Date = COALESCE(Payment90_PaidOn, Payment90_RequestedOn) WHERE Payment90_Status <> 'NotRequested';");
        migrationBuilder.Sql("UPDATE Sites SET Status = 'ChequeRequested' WHERE Payment90_Status = 'Requested';");
        migrationBuilder.Sql("UPDATE Sites SET Stage100Date = COALESCE(Payment100_PaidOn, Payment100_RequestedOn) WHERE Payment100_Status <> 'NotRequested';");
        migrationBuilder.Sql("UPDATE Sites SET Status = 'ChequeRequested' WHERE Payment100_Status = 'Requested';");
        migrationBuilder.Sql("UPDATE Sites SET Status = 'ProjectDelivered' WHERE Status = 'NotSet' AND IsDelivered = 1;");
        migrationBuilder.DropColumn(name: "Payment60_Status", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment60_RequestedOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment60_PaidOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment60_ChequeNumber", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment80_Status", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment80_RequestedOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment80_PaidOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment80_ChequeNumber", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment90_Status", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment90_RequestedOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment90_PaidOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment90_ChequeNumber", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment100_Status", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment100_RequestedOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment100_PaidOn", table: "Sites");
        migrationBuilder.DropColumn(name: "Payment100_ChequeNumber", table: "Sites");
        migrationBuilder.DropColumn(name: "NoProgressDays", table: "Settings");
        migrationBuilder.DropColumn(name: "ChequeOverdueDays", table: "Settings");
    }
}
