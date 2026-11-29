import TemplateOne from "./templates/TemplateOne.jsx";
import TemplateTwo from "./templates/TemplateTwo.jsx";
import TemplateThree from "./templates/TemplateThree.jsx";

export const templates = [
  { id: "editorial", name: "تحريري", description: "مساحات هادئة وتفاصيل أنيقة", component: TemplateOne },
  { id: "studio", name: "استوديو", description: "ألوان جريئة وشخصية مرحة", component: TemplateTwo },
  { id: "grid", name: "شبكي", description: "تخطيط عصري واضح ومنظم", component: TemplateThree },
];

export function getTemplate(id) {
  return templates.find((template) => template.id === id) ?? templates[0];
}
