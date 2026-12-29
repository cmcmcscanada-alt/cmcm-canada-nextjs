/** Shared names, descriptions, and image files for CMCM departments. */
export type Department = {
  name: string;
  text: string;
  image: string;
};

export const DEPARTMENTS: Department[] = [
  { name: "Children Ministry", text: "Behold, children are a heritage from the Lord, the fruit of the womb is a reward.", image: "children.jpg" },
  { name: "CMCM Youth for Christ", text: "Remember your Creator in the days of your youth.", image: "youth.jpg" },
  { name: "Cornerstone Choir", text: "We will bless the Lord at all times and His praise will continually be in our mouth.", image: "choir.jpg" },
  { name: "Ushers", text: "Ushering department", image: "usher.webp" },
  { name: "Children Teachers", text: "Train up a child in the way he should go, and he will not depart from it.", image: "teacher.webp" },
  { name: "Security Team", text: "Unless the Lord watches over the city, the watchman stays awake in vain.", image: "security.webp" },
  // { name: "Evangelism Team", text: "Preaching the gospel of Jesus Christ to all nations.", image: "evangelism.jpg" },
  { name: "Eagle Women", text: "CMCM Eagle Women is headed by Pastor Folashade Adebisi, the wife of Prophet Peter Abiola Adebisi.", image: "eagle.jpg" },
  { name: "Noble Men", text: "CMCM Noble Men is headed by the chairman of the board.", image: "noble.webp" },
];

export const departmentImage = (filename: string) => `/about/departments/${filename}`;
