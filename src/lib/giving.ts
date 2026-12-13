/**
 * The ways to give, shown on the Giving screen (src/app/giving.tsx). Edit this file to change
 * them. There are no in-app payments: people copy the details into their own banking app.
 *
 * How to edit:
 *   - one entry per purpose (the card's title)
 *   - each { k, v } pair is one line: k = what it is, v = the value. Each line gets its own Copy
 *     button. Keep numbers in quotes so a leading zero is not lost ("01704").
 * Never put anything here you don't want visible to everyone who installs the app.
 */
export type GivingField = { k: string; v: string };
export type GivingOption = { title: string; fields: GivingField[] };

export const GIVING_OPTIONS: GivingOption[] = [
  {
    title: "Offering / Tithe / Donations",
    fields: [{ k: "Interac e-Transfer email", v: "cmcmdonate1@gmail.com" }],
  },
  {
    title: "Welfare Donation",
    fields: [{ k: "Interac e-Transfer email", v: "cmcmcanadawelfare@gmail.com" }],
  },
  {
    title: "Building Project",
    fields: [
      { k: "Bank", v: "RBC" },
      { k: "Account name", v: "CMCM Worldwide" },
      { k: "Transit number", v: "01704" },
      { k: "Account number", v: "100074" },
      { k: "Interac e-Transfer email", v: "cmcmprojects@gmail.com" },
    ],
  },
];
