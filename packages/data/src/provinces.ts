import type { Province } from "./types"

/** Nepal's seven provinces, by official number. */
export const PROVINCES: readonly Province[] = [
  { id: 1, name: { ne: "कोशी", en: "Koshi" }, capital: { ne: "विराटनगर", en: "Biratnagar" } },
  { id: 2, name: { ne: "मधेश", en: "Madhesh" }, capital: { ne: "जनकपुर", en: "Janakpur" } },
  { id: 3, name: { ne: "बागमती", en: "Bagmati" }, capital: { ne: "हेटौंडा", en: "Hetauda" } },
  { id: 4, name: { ne: "गण्डकी", en: "Gandaki" }, capital: { ne: "पोखरा", en: "Pokhara" } },
  { id: 5, name: { ne: "लुम्बिनी", en: "Lumbini" }, capital: { ne: "देउखुरी", en: "Deukhuri" } },
  {
    id: 6,
    name: { ne: "कर्णाली", en: "Karnali" },
    capital: { ne: "वीरेन्द्रनगर", en: "Birendranagar" },
  },
  {
    id: 7,
    name: { ne: "सुदूरपश्चिम", en: "Sudurpashchim" },
    capital: { ne: "गोदावरी", en: "Godawari" },
  },
]
