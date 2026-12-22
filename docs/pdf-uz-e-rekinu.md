# PDF uz e-rēķinu (`/pdf-uz-e-rekinu`)

Free tool: a visitor drops a PDF invoice, checks the fields and downloads a
Peppol BIS Billing 3.0 invoice (UBL 2.1). It runs entirely in the browser.

| File | Does |
| --- | --- |
| `src/lib/einvoice/pdf.ts` | text layer of the PDF (pdf.js, loaded on first use) |
| `src/lib/einvoice/parse.ts` | text to invoice draft: labels, and quantity x price = sum |
| `src/lib/einvoice/ubl.ts` | form checks, totals, XML |
| `src/components/einvoice/PdfToEInvoice.tsx` | the form |

## Rules to keep

- No invoice data leaves the browser. Analytics events carry no field values,
  and `data-clarity-mask="True"` keeps the tool out of Clarity recordings.
- What the parser cannot find stays empty; it never invents a value.
- Not supported: scans (no OCR), credit notes, prepaid amounts, export and
  intra-community supply of goods, parties outside LV, LT, EE, PL and DE.

## Checking the XML

`npm run einvoice:e2e <base> out.xml` saves the sample's XML. Before changing
`ubl.ts`, run such output through the official rules, for example at
https://www.itb.ec.europa.eu/invoice/upload. The first version passed the UBL
2.1 schema and the CEN and Peppol Schematron rules of release 2026.11 (from
the Maven package `com.helger.phive.rules:phive-rules-peppol`) for every VAT
option in the form. Peppol publishes new rules twice a year.
