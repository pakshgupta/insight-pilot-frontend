import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import PptxGenJS from "pptxgenjs";

export const exportImage = async (id) => {
  const element = document.getElementById(`chart-export-${id}`);

  if (!element) return alert("Chart not found");

  const canvas = await html2canvas(element);

  const link = document.createElement("a");
  link.download = "insight.png";
  link.href = canvas.toDataURL();
  link.click();
};

export const exportPDF = async (id) => {
  const element = document.getElementById(`chart-export-${id}`);

  if (!element) return alert("Chart not found");

  const canvas = await html2canvas(element);
  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF("p", "mm", "a4");

  pdf.text("Insight Report", 10, 10);
  pdf.addImage(imgData, "PNG", 10, 20, 180, 100);

  pdf.save("insight.pdf");
};

export const exportPPT = async () => {
  const pptx = new PptxGenJS();
  const slide = pptx.addSlide();

  slide.addText("Insight Report", {
    x: 1,
    y: 0.5,
    fontSize: 18,
  });

  pptx.writeFile("Insight.pptx");
};
