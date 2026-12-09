// ─────────────────────────────────────────────────────────────
// story/inventory.js — 인벤토리 상세 설명 (Inventory Explanation V2)
//
//   ▸ 이름·그림 경로는 assets.js 의 ITEMS, 여기는 설명 글만
//   ▸ 한 줄 = 한 문단
//   ▸ 강조:  **굵게**   *기울임*   ***굵게+기울임***
// ─────────────────────────────────────────────────────────────

// 인벤토리 페이지의 챕터 제목 (subtitle 을 비우면 "Chapter 3" 만 보여요)
export const INVENTORY_CHAPTERS = [
  { chapter: 1, subtitle: 'The Eye of Empire' },
  { chapter: 2, subtitle: 'The Voice of Local' },
  { chapter: 3, subtitle: '' },
]

export const INVENTORY_TEXT = {
  // ── Chapter 1 ──
  floraSylvatica: [
    "One of Takenoshin Nakai's major publications documenting the plants of Korea during the Japanese colonial period.",
    "Nakai's botanical research in Korea was supported by the Government-General of Korea. The publication also records \"Uchiwa-no-ki,\" the Japanese name given to the Miseon namu.",
  ],
  herbarium: [
    'Long before coming to Korea, Nakai spent years studying herbarium specimens and botanical literature at the University of Tokyo.',
    "By carefully comparing preserved specimens, he examined even the smallest differences among plants to identify the distinctive characteristics of Korea's flora.",
    'This close observation became an important foundation for his botanical research.',
  ],
  botanicalCongress: [
    'Modern botanical nomenclature follows a system rooted in the work of Swedish botanist **Carl Linnaeus (1707-1778).**',
    'Within this system, priority is given to the first formally published scientific name. A botanical name is accompanied by an author, identifying the scholar responsible for formally publishing that name under the authority.',
    'This is why **"Nakai"** appears after *Abeliophyllum distichum.*',
    "Through this international naming system, Nakai's name became permanently associated with the species he formally described.",
  ],

  // ── Chapter 2 ──
  hyangmyeongjip: [
    'Published in 1937, the *Joseon Singmul Hyangmyeongjip* was created through an effort to identify and record Korean names for the plants of Joseon.',
    'The scholars involved believed that plant names reflected the relationship between the land, its plants, and the people who had lived alongside them. They also hoped that the study of Korean plants would one day be carried out by Korean scholars themselves.',
    'The Miseon Tree had not appeared in earlier Korean historical records. Rather than continuing to use its Japanese name, the scholars sought to give the tree a Korean name—one that reflected their language, culture, and understanding of nature.',
    'Their work, however, took place under the surveillance of the Government-General of Korea. At the time, the Korean Language Society had also come under intense scrutiny from the Japanese authorities.',
    "Professor Chung, Tae Hyun, who led the project to document Korean plant names, explained that their work was intended to educate people who could not read Japanese. This explanation helped ease the authorities' suspicions.",
    'The **Joseon Natural History Research Society** was founded in May 1933. Later that same year, the **Korean Language Society** published the **Unified Korean Orthography,** followed by the **Collection of Standard Korean Vocabulary** in 1936.',
    'This process of linguistic standardization, known as **sajeong,** determined which Korean words would be recognized as standard Korean based on actual usage. The same principles later guided the selection and recording of Korean plant names in the ***Joseon Singmul Hyangmyeongjip.***',
    'The Korean name **"Miseon namu"** (미선나무) can be found on its pages.',
  ],
  fieldJournal: [
    'A field journal and botanical notebook used to document observations made during plant-collecting expeditions.',
    'For Korean botanists such as Chang, Hyung Doo, fieldwork involved traveling through the mountains and landscapes of Joseon, collecting plant specimens and recording their characteristics through notes and botanical drawings.',
    'During the colonial period, field collecting became more than scientific research. It offered Korean scholars a way to experience, practice, and preserve the study of their own natural environment through direct observation and documentation.',
  ],
  collectingTool: [
    'Tools used by botanists to collect and examine plant specimens during fieldwork.',
    'Chang, Hyung Doo carried these tools while traveling through the mountains of Joseon, gathering specimens for botanical study.',
    'For Korean botanists during the colonial period, collecting plants with their own hands represented more than a research method. It was a way to participate directly in scientific practice and to build knowledge of the plants growing across their own land.',
  ],

  // ── Chapter 3 ──
  seed: [
    "The Miseon namu is one of Korea's endemic plants, a rare species that grows naturally only in Korea. Its existence carries a meaning of its own.",
    'If its wild populations disappear from the Korean Peninsula, its natural habitat would disappear from the world as well. Miseon namu grows naturally only in Korea.',
    'An endemic plant is a species that grows naturally in one specific region. Some call it a native species and an indigenous plant. This means Miseon namu exist naturally only in Korea.',
    'For this reason, many of its native habitats have been designated as Natural Monuments or protected areas. However, even after receiving protection, some wild populations were damaged by illegal collecting, and one habitat eventually lost its protected status.',
    'As new native habitats have been discovered, additional sites have also been designated for protection. These continuing conservation efforts have helped preserve the Miseon namu in its natural environment.',
    'The seeds of the Miseon namu symbolize nature, resilience, and renewal.',
  ],
  fruit: [
    "'Miseon namu' the name comes from its fruit. The name is written with the Chinese characters meaning \"tail\" and \"fan.\"",
    'It was inspired by the shape of the fruit, which resembles a traditional Korean folding fan known as Miseon.',
    'These rounded paper fans, covered on both sides, were once commonly used in Korea. When we looked at the fruit, the resemblance was unmistakable.',
    "That's how the tree received the name.",
    '### ***Abeliophyllum distichum***',
    "The genus name ***Abeliophyllum*** refers to the resemblance of the Miseon namu's leaves to those of the genus ***Abelia.***",
    'The species name ***distichum*** means **"arranged in two rows,"** referring to the way its leaves grow opposite one another in two neat rows.',
    'Although the scientific name was originally based on the genus ***Abelia,*** that genus is now classified as ***Zabelia*** in both the **National Standard Plant List** and the **National Species List of Korea.**',
    "***Zabelia*** grows mainly in Korea's limestone regions, including areas around **Mungyeong, Jecheon, and Yeongwol.** Like the Miseon namu, it also thrives in sunlight.",
  ],
  flower: [
    'The flowers of the Miseon namu closely resemble those of forsythia, with delicate, bell-shaped blossoms composed of four petals.',
    'This resemblance is reflected in its English name: **White Forsythia.**',
    'Despite their similar appearance, the Miseon namu and forsythia are different species.',
  ],
}
