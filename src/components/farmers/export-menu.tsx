"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  downloadBlob,
  escapeSpreadsheetRow,
  escapeSpreadsheetValue,
  flattenFarmers,
} from "@/lib/export";
import type { FarmerRecord } from "@/lib/types";

export function ExportMenu({ farmers }: { farmers: FarmerRecord[] }) {
  async function exportCsv() {
    const rows = flattenFarmers(farmers);
    const headers = Object.keys(rows[0] ?? {});
    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers
          .map((header) =>
            `"${escapeSpreadsheetValue(row[header as keyof typeof row]).replaceAll('"', '""')}"`,
          )
          .join(","),
      ),
    ].join("\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "krishiconnect-farmers.csv");
    toast.success("CSV export ready");
  }

  async function exportExcel() {
    const ExcelJS = await import("exceljs");
    const rows = flattenFarmers(farmers);
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Farmers");
    worksheet.columns = Object.keys(rows[0] ?? { Farmer: "" }).map((key) => ({
      header: key,
      key,
      width: Math.min(Math.max(key.length + 6, 14), 32),
    }));
    rows.forEach((row) => worksheet.addRow(escapeSpreadsheetRow(row)));
    worksheet.getRow(1).font = { bold: true };
    const buffer = await workbook.xlsx.writeBuffer();
    downloadBlob(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "krishiconnect-farmers.xlsx",
    );
    toast.success("Excel export ready");
  }

  async function exportPdf() {
    const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
    const rows = flattenFarmers(farmers);
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
    let page = pdf.addPage([842, 595]);
    const margin = 36;
    let y = 548;

    page.drawText("KrishiConnect Farmer Report", {
      x: margin,
      y,
      size: 18,
      font: bold,
      color: rgb(0.1, 0.36, 0.23),
    });
    y -= 28;
    page.drawText(`Generated records: ${rows.length}`, { x: margin, y, size: 10, font });
    y -= 22;

    const headers = ["Code", "Name", "Phone", "Village", "District", "Crops", "Irrigation"];
    const widths = [92, 126, 82, 100, 92, 150, 116];
    const drawRow = (values: string[], rowY: number, isHeader = false) => {
      let x = margin;
      values.forEach((value, index) => {
        page.drawText(String(value).slice(0, 30), {
          x,
          y: rowY,
          size: isHeader ? 9 : 8,
          font: isHeader ? bold : font,
          color: isHeader ? rgb(0.1, 0.1, 0.1) : rgb(0.18, 0.2, 0.24),
        });
        x += widths[index];
      });
    };

    drawRow(headers, y, true);
    y -= 16;
    rows.forEach((row) => {
      if (y < 40) {
        page = pdf.addPage([842, 595]);
        y = 548;
        drawRow(headers, y, true);
        y -= 16;
      }
      drawRow(
        [
          row["Farmer Code"],
          row.Name,
          row.Phone,
          row.Village,
          row.District,
          row.Crops,
          row["Irrigation Type"],
        ].map(String),
        y,
      );
      y -= 14;
    });

    const bytes = await pdf.save();
    const pdfBuffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer;
    downloadBlob(
      new Blob([pdfBuffer], { type: "application/pdf" }),
      "krishiconnect-farmer-report.pdf",
    );
    toast.success("PDF report ready");
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" type="button" variant="outline" onClick={exportCsv}>
        <Download className="size-4" />
        CSV
      </Button>
      <Button size="sm" type="button" variant="outline" onClick={exportExcel}>
        <Download className="size-4" />
        Excel
      </Button>
      <Button size="sm" type="button" variant="outline" onClick={exportPdf}>
        <Download className="size-4" />
        PDF
      </Button>
    </div>
  );
}
