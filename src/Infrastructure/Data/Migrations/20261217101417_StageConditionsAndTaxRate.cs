using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Canon.Contractors.Infrastructure.Data.Migrations;

/// <inheritdoc />
public partial class _20261217101417_StageConditionsAndTaxRate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateOnly>(
            name: "FundsReceivedOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<decimal>(
            name: "WithholdingTaxRate",
            table: "Settings",
            type: "TEXT",
            nullable: false,
            defaultValue: 0m);

        migrationBuilder.UpdateData(
            table: "Settings",
            keyColumn: "Id",
            keyValue: 1,
            column: "WithholdingTaxRate",
            value: 0.01m);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "FundsReceivedOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "WithholdingTaxRate",
            table: "Settings");
    }
}
