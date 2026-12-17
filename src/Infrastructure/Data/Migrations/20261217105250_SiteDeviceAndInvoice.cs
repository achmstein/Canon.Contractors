using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Canon.Projects.Infrastructure.Data.Migrations;

/// <inheritdoc />
public partial class _20261217105250_SiteDeviceAndInvoice : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "DeviceModel",
            table: "Sites",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "DeviceSerial",
            table: "Sites",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "Hospital",
            table: "Sites",
            type: "TEXT",
            maxLength: 300,
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "InstalledOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "InvoiceNumber",
            table: "Sites",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<bool>(
            name: "VatIncluded",
            table: "Sites",
            type: "INTEGER",
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "WarrantyMonths",
            table: "Sites",
            type: "INTEGER",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "EpoxyPartNumber",
            table: "Settings",
            type: "TEXT",
            maxLength: 50,
            nullable: false,
            defaultValue: "");

        migrationBuilder.UpdateData(
            table: "Settings",
            keyColumn: "Id",
            keyValue: 1,
            column: "EpoxyPartNumber",
            value: "1092");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "DeviceModel",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "DeviceSerial",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "Hospital",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "InstalledOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "InvoiceNumber",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "VatIncluded",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "WarrantyMonths",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "EpoxyPartNumber",
            table: "Settings");
    }
}
