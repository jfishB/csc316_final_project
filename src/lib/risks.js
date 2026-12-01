// The seven risk factors in Part 1.
// climate: null = no climate link found, "indirect" = weaker/indirect link, "direct" = studies link the exposure to climate change.
// familiar: shown first, before the environmental risks join the grid.
export const RISKS = [
  { id: "age", kind: "Can’t change", name: "Age", sites: "Almost all cancers", familiar: true, climate: null,
    text: "Damage to cells builds up over a lifetime. In Canada, about 9 in 10 new cancers from 2019 to 2023 were in people aged 50 or older." },
  { id: "smoking", kind: "Habit", name: "Smoking", sites: "Lung, mouth and throat, esophagus, bladder, kidney, pancreas", familiar: true, climate: null,
    text: "The main cause of lung cancer. In populations with a long history of smoking, up to 90% of lung cancers are caused by cigarettes." },
  { id: "alcohol", kind: "Habit", name: "Alcohol", sites: "Mouth and throat, esophagus, liver, colorectal, breast", familiar: true, climate: null,
    text: "Causes at least seven types of cancer, and risk rises the more you drink. The WHO says no safe amount has been found in terms of cancer risk." },
  { id: "weight", kind: "Habit", name: "Body weight and activity", sites: "Colorectal, esophagus, kidney, liver, pancreas, uterus, ovary, thyroid", familiar: true, climate: "indirect",
    text: "A 2025 review suggests extreme heat and changes in food supply may affect how active people are and what they eat. This link is indirect and less studied.",
    tag: "Indirectly climate-linked" },
  { id: "smoke", kind: "Environment", name: "Air pollution and wildfire smoke", sites: "Lung (and possibly brain)", familiar: false, climate: "direct",
    text: "Fine particle air pollution (PM2.5) is a confirmed cause of lung cancer. A study that followed 2 million Canadians found a 4.9% higher rate of lung cancer in people living within 50 km of recent wildfires.",
    tag: "Climate-linked: climate change made BC’s 2017 burned area 7–11 times larger" },
  { id: "sun", kind: "Environment", name: "Sun and UV", sites: "Melanoma and other skin cancers", familiar: false, climate: "direct",
    text: "UV radiation from sunlight is a confirmed cause of melanoma and other skin cancers. Warmer weather can mean more time outside, and one study found skin cancer was more common where summers are hotter.",
    tag: "Climate-linked" },
  { id: "screening", kind: "Health care", name: "Missed screening", sites: "Colorectal, breast, cervix: found later", familiar: false, climate: "direct",
    text: "When hurricanes hit Puerto Rico in 2017, colorectal cancer diagnoses fell to half the expected number that month, and late-stage cases later rose above what was expected.",
    tag: "Climate-linked: extreme weather disrupts care" }
];

export const CLIMATE_COUNT = RISKS.filter(r => r.climate).length;
export const DIRECT_COUNT = RISKS.filter(r => r.climate === "direct").length;
