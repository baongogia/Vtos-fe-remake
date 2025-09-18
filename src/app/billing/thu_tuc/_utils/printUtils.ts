export const handleAfterPrint = () => {
  document.body.style.overflow = "";
};

export const handleBeforePrint = () => {
  document.body.style.overflow = "visible";
  return Promise.resolve();
};

export const printSingleOrder = (
  setTemplateType: (type: "order" | "lift") => void,
  printFn: () => void
) => {
  setTemplateType("order");
  setTimeout(() => {
    printFn();
  }, 100);
};

export const printOrderList = (
  setTemplateType: (type: "order" | "lift") => void,
  printFn: () => void
) => {
  setTemplateType("lift");
  setTimeout(() => {
    printFn();
  }, 100);
};

export const invoicePageStyle = `
  @media print {
    body {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
`;

export const receiptPageStyle = `
  @media print {
    body {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
`;
