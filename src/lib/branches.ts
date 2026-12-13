/**
 * The church's international headquarters and branches: where they are, who leads them, and who
 * to call or write to. This is what the Addresses screen (src/app/addresses.tsx) shows: the
 * headquarters card at the very top, then the branches. Edit this file to change it. Nothing here
 * comes from a server.
 *
 * How to edit:
 *   - add a branch: copy one { ... } block below and change its details
 *   - `region` is the group heading on the screen (branches with the same region are grouped);
 *     groups appear in the order their first branch is listed here
 *   - `address` is what people read; `mapsQuery` is what the "Directions" button sends to the
 *     phone's maps app (a clean version of the address, without unit numbers or notes)
 *   - `phone` can be written with spaces or brackets; tapping it dials the digits
 *   - `pastor`, `president`, `contacts` and `emails` are all optional: a card only shows what it has
 * The first branch below is also used as the default place for in-person programs in the app's sample data.
 */
export type BranchContact = { name: string; phone: string };

export type Branch = {
  name: string;
  city: string;
  region: string;
  pastor?: string; // pastor in charge
  president?: string; // president, used for the international headquarters
  vicePresident?: string;
  address: string;
  mapsQuery: string;
  contacts?: BranchContact[];
  emails?: string[]; // email addresses; tapping one opens the mail app
  website?: string;
  socials?: { name: string; url: string }[];
  vicePresidentSocials?: { name: string; url: string }[];
};

export type ChurchLeader = {
  name: string;
  role: string;
  place?: string;
};

// The international headquarters, shown at the very top of the Addresses screen.
export const HEADQUARTERS: Branch = {
  name: "Christ Miracle Church Mission Worldwide International Headquarters",
  city: "Lagos",
  region: "Nigeria",
  president: "Prophet Peter Abiola Adebisi",
  vicePresident: "Pastor Mrs. Folashade Adebisi",
  address: "1 CMCM Driveway, Off Isola Bello Street, Akiode, Ojodu Berger, Lagos, Nigeria",
  mapsQuery: "1 CMCM Driveway, Off Isola Bello Street, Akiode, Ojodu Berger, Lagos, Nigeria",
  contacts: [{ name: "Prophet Peter Abiola Adebisi", phone: "+234 805 534 0000" }],
  emails: ["admin@cmcmworldwide.com"],
  socials: [
      {name: "YouTube", url: "https://www.youtube.com/@prophetpeterabiolaadebisic2805"},
      { name: "Facebook", url: "https://www.facebook.com/ProphetPeterAbiolaAdebisicmcmWorldwide" },
      { name: "TikTok", url: "https://www.tiktok.com/@prophetabiola1" },
  ],
  vicePresidentSocials: [
    { name: "Facebook", url: "https://www.facebook.com/adebisi.adebisi.92798" },
    { name: "Instagram", url: "https://www.instagram.com/folasadeolatunbosunadebisi/" },
    { name: "TikTok", url: "https://www.tiktok.com/@folasadeadebisi" },
  ],
  website: "https://cmcmworldwide.com",
};

// The website's leader roster is separate from branch contact details so that adding
// associate or administrative leaders never changes what the Contact page displays.
export const CANADA_LEADERS: ChurchLeader[] = [
  { name: "Pastor Ayodele Falope", role: "CMCM Canada", place: "Albion, Ontario" },
  { name: "Pastor Timothy Fadele", role: "Administrative Pastor - Canada", place: "Albion, Ontario" },
  { name: "Pastor Julius Oluwajodu", role: "Associate Pastor", place: "Albion, Ontario" },
  { name: "Pastor Mrs. Kemi Oduwole", role: "Associate Pastor", place: "Albion, Ontario" },
  { name: "Pastor Oluremi Oyetunji", role: "Associate Pastor", place: "Albion, Ontario" },
  { name: "Pastor Mrs. Temitope Apata", role: "Pastor in charge", place: "Scarborough, Ontario" },
  { name: "Pastor Mrs. Oluwatosin Ajakaye", role: "Pastor in charge", place: "London, Ontario" },
  { name: "Pastor Joseph Otuyemi", role: "Pastor in charge", place: "Niagara Falls, Ontario" },
  { name: "Pastor Olusina Bolarinwa", role: "Pastor in charge", place: "Woodstock, Ontario" },
  { name: "Pastor Abimbola Ojo", role: "Pastor in charge", place: "Winnipeg, Manitoba" },
];

export const BRANCHES: Branch[] = [
  {
    name: "Albion Branch (CMCM Kings Assembly)",
    city: "Etobicoke",
    region: "Ontario",
    pastor: "Pastor Ayodele Falope",
    address: "1780 Albion Road, Unit 3 & 4, Etobicoke, ON M9V 1C1, Canada",
    mapsQuery: "1780 Albion Road, Etobicoke, ON M9V 1C1, Canada",
    contacts: [
      { name: "Pastor Ayodele Falope", phone: "+1 437 667 8250" },
      { name: "Pastor Timothy Fadele", phone: "+1 647 913 7009" },
    ],
    emails: ["info@cmcmcanada.ca"],
    website: "https://cmcmcanada.ca",
    socials: [
        {name: "YouTube", url: "https://www.youtube.com/@cmcmcanadakingsassembly8558"},
        {name: "Facebook", url: "https://www.facebook.com/cmcmcanada.kingsassembly"},
        {name: "Instagram", url: "https://www.instagram.com/cmcmcanada1"},
    ],
  },
  {
    name: "Scarborough, (CMCM Powerhouse)",
    city: "Scarborough",
    region: "Ontario",
    pastor: "Pastor Mrs. Temitope Apata",
    address: "3850 Finch Avenue East, Scarborough, ON M1T 3E7",
    mapsQuery: "3850 Finch Avenue East, Scarborough, ON M1T 3E7, Canada",
    contacts: [
      { name: "Pastor Mrs. Temitope Akpata", phone: "+1 416 878 8066" },
      { name: "Pastor Banjo Fayose", phone: "+1 226 582 3583" },
    ],
    socials: [
        {name: "Facebook", url: "https://www.facebook.com/share/14zdLShGgPL/"},
        {name: "Instagram", url: "https://www.instagram.com/cmcmscarborough?lqvp=MWczcHZwaXI5YXMweQ=="},
        {name: "TikTok", url: "https://www.tiktok.com/@cmcm.power.house?lang=en&is_from_webapp=1&sender_device=mobile&sender_web_id=7713967342406157876"},
    ],
  },
  {
    name: "CMCM London, Ontario Branch",
    city: "London",
    region: "Ontario",
    pastor: "Pastor Mrs. Oluwatosin Ajakaye",
    address: "South London Community Center, 1119 Jalna Blvd, London, ON N6E 3B3",
    mapsQuery: "South London Community Center, 1119 Jalna Blvd, London, ON N6E 3B3, Canada",
    contacts: [
      { name: "Pastor Mrs. Tosin Ajakaiye", phone: "+1 437 985 8195" },
      { name: "Pastor Mrs. Jumoke Adejugbe", phone: "+1 647 901 5070" },
    ],
  },
  {
    name: "CMCM Niagara, Ontario Branch",
    city: "Niagara Falls",
    region: "Ontario",
    pastor: "Pastor Joseph Otuyemi",
    address: "5810 Ferry Street, Niagara Falls (Niagara Falls Museum), ON L2G 1S9",
    mapsQuery: "5810 Ferry Street, Niagara Falls, ON, Canada",
    contacts: [
      { name: "Pastor Joseph Otuyemi", phone: "+1 416 312 7593" },
      { name: "Blessing", phone: "+1 647 629 6392" },
    ],
  },
  {
    name: "CMCM Kitchener, Ontario Branch",
    city: "Kitchener",
    region: "Ontario",
    pastor: "Christian & Anthonia Omoenfoh",
    address: "341 Traynor Avenue, Kitchener, ON N2C 2H4",
    mapsQuery: "341 Traynor Avenue, Kitchener, ON, Canada",
    contacts: [
      { name: "Elder Benjamin Okafor", phone: "+1 647 702 7787" },
      { name: "Christian & Anthonia Omoenfoh", phone: "+1 437 440 2521" },
    ],
  },
  {
    name: "CMCM Woodstock Ontario Branch",
    city: "Woodstock",
    region: "Ontario",
    pastor: "Pastor Olusina Bolarinwa",
    address: "157 Prince Charles Cr, Woodstock, ON N4T 0N1",
    mapsQuery: "157 Prince Charles Cr, Woodstock, ON N4T 0N1, Canada",
    contacts: [{ name: "Pastor Olusina Bolarinwa", phone: "+1 437 235 8811" }],
  },
  {
    name: "CMCM Alberta, Calgary Branch",
    city: "Calgary",
    region: "Alberta",
    pastor: "Pastor Mrs. Kemisola Ayodele",
    address: "151 Berwick Way NW, Calgary, AB T3K 1B8",
    mapsQuery: "151 Berwick Way NW, Calgary, AB T3K 1B8, Canada",
    contacts: [
      { name: "Pastor Mrs. Kemisola Ayodele", phone: "+1 825 488 4540" },
      { name: "Pastor Mrs. Fadekemi Asama", phone: "+1 437 979 1222" },
    ],
  },
  {
    name: "CMCM Winnipeg Branch",
    city: "Winnipeg",
    region: "Manitoba",
    pastor: "Pastor Abimbola Ojo",
    address: "196 Osborne Street, Winnipeg, MB R3L 2H5",
    mapsQuery: "196 Osborne Street, Winnipeg, MB R3L 2H5, Canada",
    contacts: [{ name: "Pastor Abimbola Ojo", phone: "+1 437 223 2367" }],
  },
];

// "tel:" link for a phone number written any way: keeps only the + and the digits.
export const phoneLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
