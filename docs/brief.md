---
name: brief
description: The problem brief for this project, the Clinical Meal Planner. Who the user is, what they need, the rules the tool must follow, the data you are given, and what "done" looks like. Read before planning or building any feature.
---

# Problem Brief: Clinical Meal Planner

## The stakeholder

> "I have a patient with Type 2 diabetes, stage 3 kidney disease and a peanut allergy. Diabetes says keep carbs under 45 g per meal. Kidney disease says keep potassium under 2500 mg a day, phosphorus under 1000 mg, and protein to 0.6 g per kilo of body weight. The allergy rules out whole groups of food.
>
> Right now I cross-check three guideline sheets and a nutrition database by hand. It takes **45 minutes per patient**, and I still miss things. I need a tool where I set the patient's conditions, and it checks every limit at once while I build the meal plan. It should warn me the moment something goes over."

A clinical dietitian who plans meals for patients with several medical conditions at once.

## What you know

- The dietitian has **many patients**. Each has a different mix of conditions (diabetes, kidney disease, high blood pressure, heart failure) and allergies.
- Kidney disease has **stages**. A patient is in one stage at a time.
- Each condition comes with **nutrient limits**. Kidney disease limits potassium and phosphorus. Diabetes limits carbs.
- Some limits are **per meal**, some are **per day**. Some depend on the patient's **body weight**. Some are **minimums**, not maximums.
- When two conditions limit the same nutrient, the **stricter limit wins**.
- Sometimes two conditions **clash**: one wants more of a nutrient, the other wants less. The tool must show the clash. The dietitian is the expert and **makes the final call**.
- Allergies must be **flagged clearly**. The dietitian decides what to do about a flagged food.
- Patient data must be **saved**, so the dietitian can come back to a patient later.
- This is a **standalone tool**. No link to hospital systems.

## What you're given

**Nutrient limits.** A file in your repo, `src/lib/constraints.ts`, lists the limits for each condition and the words to watch for each allergy. You don't need to research medical guidelines.

- Conditions: Type 2 Diabetes, kidney disease (stages 3, 4, 5 and dialysis), high blood pressure, heart failure
- Allergies: peanut, tree nut, gluten, lactose, egg, shellfish, fish, soy

**Food data.** The USDA FoodData Central API, free and public, with nutrients for hundreds of thousands of foods.

- Base URL: `https://api.nal.usda.gov/fdc/v1/`
- Get your own free key at https://fdc.nal.usda.gov/api-key-signup/ and keep it in your local `.env` as `VITE_USDA_API_KEY`. Never commit it. Send one key per team to the facilitators for the live site.
- You don't need the API yet. Early work can use fake food data.

**Starter repo.** React, TypeScript, Tailwind, Shadcn and TanStack Router are set up. You focus on the product.

## What "done" looks like

A dietitian using your tool can:

- Save a patient's profile and come back to it later
- Build a meal from real food data
- See how each food changes the patient's limits while they build, not after
- Tell at a glance which limits are safe, which are close, and which are broken
- See when two limits clash, and decide what to do
- Trust that no allergen slips through unflagged
- Tell when data for a food is missing, instead of getting a wrong number

If the dietitian can do that faster and more reliably than three guideline sheets, you've solved the problem. Screens, layout and how the feedback looks are up to you.

## Stretch goals (only after the core works)

- A full day of meals with daily totals, or a whole week
- A plan the patient can take home, explaining which limits shaped it
- Swap suggestions ("high in potassium, try these instead")
- Custom foods that aren't in the USDA database
- A **demo** login for several dietitians. Label it clearly as fake and not secure, and never use a real password.

## What you're NOT given

- What the tool looks like
- Which screens or features to build
- How to organise the experience

Those decisions are yours. Your spec is where you make them.
