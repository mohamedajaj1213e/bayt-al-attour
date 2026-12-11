import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { SHOP_CITY, SHOP_PHONE, money, publicUrl } from "./format";

export type ShareLine = {
  name: string;
  ml: number;
  qty: number;
  lineTotal: number;
  available: boolean;
};

export function cartWhatsappText(lines: ShareLine[], subtotal: number, shipping: number) {
  const rows = lines.map((line) => {
    const price = line.available ? money(line.lineTotal) : "غير متاح";
    return `• ${line.name} — ${line.ml} مل × ${line.qty} — ${price}`;
  });
  return [
    "مرحباً بيت العطور",
    `طلب من السلة — ${SHOP_CITY}`,
    "",
    ...rows,
    "",
    `المجموع: ${money(subtotal)}`,
    `الشحن: ${shipping === 0 ? "مجاني" : money(shipping)}`,
    `الإجمالي: ${money(subtotal + shipping)}`,
  ].join("\n");
}

function text(value: string) {
  return document.createTextNode(value);
}

function row(parent: HTMLElement, label: string, value: string, strong = false) {
  const line = document.createElement("div");
  line.style.cssText = "display:flex;justify-content:space-between;gap:16px;padding:8px 0;border-bottom:1px solid #eadfD2;";
  const left = document.createElement(strong ? "strong" : "span");
  const right = document.createElement(strong ? "strong" : "span");
  left.appendChild(text(label));
  right.appendChild(text(value));
  line.append(left, right);
  parent.appendChild(line);
}

async function receiptNode(lines: ShareLine[], subtotal: number, shipping: number) {
  await document.fonts.ready;
  const sheet = document.createElement("div");
  sheet.dir = "rtl";
  sheet.style.cssText = [
    "position:fixed",
    "top:0",
    "left:0",
    "width:794px",
    "padding:36px",
    "background:#fff",
    "color:#1c1612",
    "font-family:Tajawal,Tahoma,sans-serif",
    "z-index:-1",
    "pointer-events:none",
  ].join(";");

  const logo = document.createElement("img");
  logo.src = publicUrl("logo.png");
  logo.alt = "";
  logo.style.cssText = "width:120px;height:auto;margin-bottom:12px;";
  sheet.appendChild(logo);
  try {
    await logo.decode();
  } catch {
    logo.remove();
  }

  const title = document.createElement("h1");
  title.style.cssText = "font-family:Amiri,serif;font-size:36px;margin:0 0 4px;";
  title.appendChild(text("بيت العطور"));
  const meta = document.createElement("p");
  meta.style.margin = "0 0 18px";
  meta.appendChild(text(`${SHOP_CITY} · ${SHOP_PHONE} · ${new Date().toLocaleString("ar-SY")}`));
  const heading = document.createElement("h2");
  heading.style.cssText = "font-family:Amiri,serif;font-size:24px;margin:0 0 8px;";
  heading.appendChild(text("طلب السلة"));
  sheet.append(title, meta, heading);

  for (const line of lines) {
    row(
      sheet,
      `${line.name} · ${line.ml} مل × ${line.qty}`,
      line.available ? money(line.lineTotal) : "غير متاح",
    );
  }
  row(sheet, "المجموع", money(subtotal));
  row(sheet, "الشحن", shipping === 0 ? "مجاني" : money(shipping));
  row(sheet, "الإجمالي", money(subtotal + shipping), true);

  const note = document.createElement("p");
  note.style.cssText = "margin:16px 0 0;color:#6d6258;";
  note.appendChild(text("يمكن إرفاق هذا الملف في واتساب."));
  sheet.appendChild(note);
  document.body.appendChild(sheet);
  return sheet;
}

export async function shareCartPdf(lines: ShareLine[], subtotal: number, shipping: number) {
  const sheet = await receiptNode(lines, subtotal, shipping);
  try {
    const canvas = await html2canvas(sheet, { scale: 2, backgroundColor: "#ffffff" });
    const image = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 28;
    const imageWidth = pageWidth - margin * 2;
    const imageHeight = (canvas.height * imageWidth) / canvas.width;
    let heightLeft = imageHeight;
    let position = margin;
    pdf.addImage(image, "PNG", margin, position, imageWidth, imageHeight);
    heightLeft -= pageHeight - margin * 2;
    while (heightLeft > 0) {
      position = margin - (imageHeight - heightLeft);
      pdf.addPage();
      pdf.addImage(image, "PNG", margin, position, imageWidth, imageHeight);
      heightLeft -= pageHeight - margin * 2;
    }

    const filename = "طلب-بيت-العطور.pdf";
    const file = new File([pdf.output("blob")], filename, { type: "application/pdf" });
    if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "طلب بيت العطور", text: "ملف طلب السلة من بيت العطور" });
        return "shared" as const;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return "cancelled" as const;
      }
    }
    pdf.save(filename);
    return "downloaded" as const;
  } finally {
    sheet.remove();
  }
}
