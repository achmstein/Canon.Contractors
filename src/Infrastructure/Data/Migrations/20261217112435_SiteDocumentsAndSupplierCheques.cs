using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Canon.Projects.Infrastructure.Data.Migrations;

/// <inheritdoc />
public partial class _20261217112435_SiteDocumentsAndSupplierCheques : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateOnly>(
            name: "AcInstalledOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "AcInvoiceNumber",
            table: "Sites",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "AcPayment100_ChequeNumber",
            table: "Sites",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "AcPayment100_PaidOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "AcPayment100_RequestedOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "AcPayment100_Status",
            table: "Sites",
            type: "TEXT",
            maxLength: 20,
            nullable: false,
            defaultValue: "NotRequested");

        migrationBuilder.AddColumn<string>(
            name: "AcPayment90_ChequeNumber",
            table: "Sites",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "AcPayment90_PaidOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "AcPayment90_RequestedOn",
            table: "Sites",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "AcPayment90_Status",
            table: "Sites",
            type: "TEXT",
            maxLength: 20,
            nullable: false,
            defaultValue: "NotRequested");

        migrationBuilder.AddColumn<string>(
            name: "AcSupplier",
            table: "Sites",
            type: "TEXT",
            maxLength: 200,
            nullable: true);

        migrationBuilder.AddColumn<int>(
            name: "BreakerAmps",
            table: "Sites",
            type: "INTEGER",
            nullable: true);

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
            name: "ElectricalCable",
            table: "Sites",
            type: "TEXT",
            maxLength: 50,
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

        migrationBuilder.AddColumn<decimal>(
            name: "Amount",
            table: "EpoxyReceipts",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "InvoiceNumber",
            table: "EpoxyReceipts",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "Payment_ChequeNumber",
            table: "EpoxyReceipts",
            type: "TEXT",
            maxLength: 100,
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "Payment_PaidOn",
            table: "EpoxyReceipts",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "Payment_RequestedOn",
            table: "EpoxyReceipts",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "Payment_Status",
            table: "EpoxyReceipts",
            type: "TEXT",
            maxLength: 20,
            nullable: false,
            defaultValue: "NotRequested");

        migrationBuilder.AddColumn<string>(
            name: "Supplier",
            table: "EpoxyReceipts",
            type: "TEXT",
            maxLength: 200,
            nullable: true);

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
            name: "AcInstalledOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcInvoiceNumber",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment100_ChequeNumber",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment100_PaidOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment100_RequestedOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment100_Status",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment90_ChequeNumber",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment90_PaidOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment90_RequestedOn",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcPayment90_Status",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "AcSupplier",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "BreakerAmps",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "DeviceModel",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "DeviceSerial",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "ElectricalCable",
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
            name: "WarrantyMonths",
            table: "Sites");

        migrationBuilder.DropColumn(
            name: "EpoxyPartNumber",
            table: "Settings");

        migrationBuilder.DropColumn(
            name: "Amount",
            table: "EpoxyReceipts");

        migrationBuilder.DropColumn(
            name: "InvoiceNumber",
            table: "EpoxyReceipts");

        migrationBuilder.DropColumn(
            name: "Payment_ChequeNumber",
            table: "EpoxyReceipts");

        migrationBuilder.DropColumn(
            name: "Payment_PaidOn",
            table: "EpoxyReceipts");

        migrationBuilder.DropColumn(
            name: "Payment_RequestedOn",
            table: "EpoxyReceipts");

        migrationBuilder.DropColumn(
            name: "Payment_Status",
            table: "EpoxyReceipts");

        migrationBuilder.DropColumn(
            name: "Supplier",
            table: "EpoxyReceipts");
    }
}
