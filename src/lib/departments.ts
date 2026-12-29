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
  { name: "Ushers", text: "We welcome every worshipper with warmth and serve with joy in God's house.", image: "usher.webp" },
  { name: "Children Teachers", text: "Train up a child in the way he should go, and he will not depart from it.", image: "teacher.webp" },
  { name: "Security Team", text: "Unless the Lord watches over the city, the watchman stays awake in vain.", image: "security.webp" },
  // { name: "Evangelism Team", text: "Preaching the gospel of Jesus Christ to all nations.", image: "evangelism.jpg" },
  { name: "Eagle Women", text: "Growing in strength, walking with dignity, and speaking with wisdom and kindness.", image: "eagle.jpg" },
  { name: "Noble Men", text: "Men of integrity, strength, and purpose.", image: "noble.webp" },
];

export const departmentImage = (filename: string) => `/about/departments/${filename}`;
