import { getTemplate } from "../templateRegistry.js";

/** Shared integration point: <PortfolioPreview data={portfolio} templateId="editorial" /> */
export default function PortfolioPreview({ data, templateId = "editorial", language = "ar" }) {
  const template = getTemplate(templateId);
  const Template = template.component;
  return <Template data={data} language={language} />;
}
