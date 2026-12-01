import faqData from "@/data/faq.json";

export type FaqItem = { id: string; tanya: string; jawab: string };
export type FaqGroup = { id: string; nama: string; items: FaqItem[] };

export const FAQ: FaqGroup[] = faqData as FaqGroup[];

export const FAQ_ITEMS: FaqItem[] = FAQ.flatMap((group) => group.items);
