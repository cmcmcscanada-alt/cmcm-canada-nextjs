/** Shared names, descriptions, and image files for CMCM departments. */
export type Department = {
  name: string;
  text: string;
  image: string;
};

export const DEPARTMENTS: Department[] = [
  { name: "Children Ministry", text: "Train up a child in the way he should go, and he will not depart from it.", image: "children.jpg" },
  { name: "CMCM Youth for Christ", text: "Remember your Creator in the days of your youth.", image: "youth.jpg" },
  { name: "Cornerstone Choir", text: "We will bless the Lord at all times and His praise will continually be in our mouth.", image: "choir.jpg" },
  { name: "Ushers", text: "We will bless the Lord at all times and His praise will continually be in our mouth.", image: "usher.jpg" },
  { name: "Children Teachers", text: "We will bless the Lord at all times and His praise will continually be in our mouth.", image: "teacher.webp" },
  { name: "Security Team", text: "Preaching the gospel of Jesus Christ to all nations.", image: "security.jpg" },
  { name: "Evangelism Team", text: "Preaching the gospel of Jesus Christ to all nations.", image: "evangelism.jpg" },
  { name: "Eagle Women", text: "CMCM Eagle Women is headed by Pastor Folashade Adebisi, the wife of Prophet Peter Abiola Adebisi.", image: "eagle.jpg" },
  { name: "Noble Men", text: "CMCM Noble Men is headed by the chairman of the board.", image: "noble.webp" },
];

export const departmentImage = (filename: string) => `/about/departments/${filename}`;
