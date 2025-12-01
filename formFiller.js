/**
 * submit_hr_survey.js
 * FIXED VERSION
 */

import fs from "fs";
import axios from "axios";

// -------------------- CONFIG --------------------

// 1. UPDATED ACTION URL (Ended in viewform before, needs formResponse)
const GOOGLE_FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLScr30tc4vtvoPjJnTZbsyLcZsHDM15IHQEwEWInQpLgEn9RXA/formResponse";

// 2. UPDATED FIELD MAP (Based on your provided URL)
const FIELD_MAP = {
  role: "entry.1567621644",           // Q1: Role
  awareness: "entry.256348139",       // Q2: Awareness
  used: "entry.540270351",            // Q3: Used?
  common_tech: "entry.910472576",     // Q4: Common Tech
  effectiveness: "entry.836728290",   // Q5: Effectiveness
  concern: "entry.606802665",         // Q6: Concern
  increase_use: "entry.543118735",    // Q7: Increase use?
  impact: "entry.245497947"           // Q8: Impact
};

const DUMMY_COUNT = 100;
const SUBMIT_COUNT = 100; // Submits 100 responses
const DELAY_MS = 1000;    // 1 second delay to be safe

// ------------------------------------------------

function weightedPick(items, weights) {
  const total = weights.reduce((a,b) => a+b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

/** 
 * CORRECTED DATA GENERATOR 
 * Strings now match the Form EXACTLY.
 */
function makeResponse() {
  // Q1: Removed "HR Professional" (not in your form list) and "Other" (causes errors)
  const roles = ["Student", "Intern / Entry-Level Employee", "Mid-Level Employee", "Senior-Level Employee"];
  const roleWeights = [30, 30, 25, 15];

  // Q2: Fixed Capitalization "Very Aware"
  const awareness = ["Yes, Very Aware", "Heard about them but not sure how they work", "Not really", "Not aware at all"];
  const awarenessW = [25, 40, 25, 10];

  // Q3: Fixed Text "Only during job applications (like online tests or ATS)"
  const used = ["Yes, frequently", "Yes, occasionally", "Only during job applications (like online tests or ATS)", "No, never"];
  const usedW = [15, 30, 30, 25];

  // Q4
  const common = [
    "AI-based recruitment tools",
    "HR chatbots for employee queries",
    "HR analytics dashboards",
    "Attendance/biometric tools",
    "Learning & development platforms",
    "Not sure"
  ];
  const commonW = [20, 18, 18, 16, 16, 12];

  // Q5
  const eff = ["Highly effective", "Moderately effective", "Slightly effective", "Not effective", "No idea"];
  const effW = [12, 40, 30, 8, 10];

  // Q6
  const concerns = ["Job replacement by AI", "Data privacy issues", "Lack of human touch", "High cost of implementation", "No major concerns", "Not sure"];
  const concernsW = [18, 30, 20, 12, 10, 10];

  // Q7
  const increase = ["Yes, definitely", "Yes, but slowly", "Not sure", "No, human processes are better"];
  const increaseW = [30, 35, 20, 15];

  // Q8
  const impact = ["Greatly improves the employee experience", "Improves it to some extent", "No noticeable change", "Makes the experience worse", "Not sure"];
  const impactW = [18, 45, 15, 7, 15];

  return {
    role: weightedPick(roles, roleWeights),
    awareness: weightedPick(awareness, awarenessW),
    used: weightedPick(used, usedW),
    common_tech: weightedPick(common, commonW),
    effectiveness: weightedPick(eff, effW),
    concern: weightedPick(concerns, concernsW),
    increase_use: weightedPick(increase, increaseW),
    impact: weightedPick(impact, impactW)
  };
}

function generateDummy(count) {
  const arr = [];
  for (let i = 0; i < count; i++) {
    arr.push(makeResponse());
  }
  return arr;
}

function saveDummyToFile(data, path = "./dummy_data.json") {
  fs.writeFileSync(path, JSON.stringify(data, null, 2), "utf-8");
  console.log(`✔ Wrote ${data.length} dummy responses to ${path}`);
}

async function submitResponseToForm(response) {
  const body = new URLSearchParams();

  Object.keys(FIELD_MAP).forEach((key) => {
    const entryId = FIELD_MAP[key];
    const value = response[key];
    if (Array.isArray(value)) {
      value.forEach(v => body.append(entryId, v));
    } else {
      body.append(entryId, value);
    }
  });

  try {
    await axios.post(GOOGLE_FORM_ACTION, body.toString(), {
      headers: { "Content-Type": "application/x-www-form-urlencoded" }
    });
  } catch (err) {
    console.error("❌ Failed to submit response.");
    if(err.response) {
      console.error(`Status: ${err.response.status}`);
      // If still 400, it's a data mismatch
      if(err.response.status === 400) console.error("Check that your data strings match the form EXACTLY.");
    }
    throw err;
  }
}

async function submitNResponses(dummyData, n) {
  for (let i = 0; i < n && i < dummyData.length; i++) {
    process.stdout.write(`Submitting ${i+1} / ${n} ... `);
    try {
      await submitResponseToForm(dummyData[i]);
      console.log("OK");
    } catch (e) {
      console.log("FAIL");
      break; 
    }
    await new Promise(r => setTimeout(r, DELAY_MS));
  }
  console.log(`\n✔ Finished.`);
}

// -------------------- main --------------------
(async function main(){
  try {
    const dummy = generateDummy(DUMMY_COUNT);
    saveDummyToFile(dummy, "./dummy_data.json");

    if (SUBMIT_COUNT > 0) {
      console.log(`Starting submission to Google Forms...`);
      await submitNResponses(dummy, SUBMIT_COUNT);
    }
  } catch (err) {
    console.error("ERROR:", err.message || err);
  }
})();