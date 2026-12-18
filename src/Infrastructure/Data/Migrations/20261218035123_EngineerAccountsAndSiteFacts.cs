using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Canon.Projects.Infrastructure.Data.Migrations;

/// <inheritdoc />
public partial class _20261218035123_EngineerAccountsAndSiteFacts : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateOnly>(
            name: "EarthingCertificateOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "HandoverHold",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "KeysReceivedOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "LeakageCertificateOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<Guid>(
            name: "EngineerId",
            table: "AspNetUsers",
            type: "TEXT",
            nullable: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "EarthingCertificateOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "HandoverHold",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "KeysReceivedOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "LeakageCertificateOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "EngineerId",
            table: "AspNetUsers");
    }
}
