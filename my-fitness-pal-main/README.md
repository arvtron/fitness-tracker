# My Fitness Pal

Build a friendly, non-corporate fitness dashboard web app based directly on the Java fitness logic provided by the user. Convert the console workflow into a smooth, modern responsive UI. The app should feel like a supportive personal fitness companion, not a corporate health platform: warm neutral background, rounded cards, subtle gradients, playful but clean typography, generous spacing, tasteful micro-interactions, and smooth page transitions. Main flow: onboarding form for goal (Cut/Maintain/Bulk), current weight, goal weight when applicable, height, age, activity level 1–5 with clear descriptions, workout days 1–6, then generate a customized workout plan using the existing Workout mappings. Nutrition section should calculate daily calorie target and protein/carb targets using the existing formulas, and let users log food. Include a daily nutrition dashboard with calorie progress, protein and carb progress, logged foods, quick-add foods from the existing FoodIdea database (Chicken, Greek Yogurt, Tofu, Rice, Sweet Potato, Apple), and the existing 4-calories-per-gram macro calculations/feedback. Include workout plan cards organized by day, nutrition summary, and a friendly daily reminder. Add smooth interactions, loading/transition states where useful, editable profile/settings, reset/restart onboarding, and mobile responsiveness. Preserve the intent and formulas of the supplied Java code rather than inventing a different fitness algorithm. Improve obvious UX issues in the original console flow, such as validation and clearer labels. This is a frontend app for demonstration; use local state/localStorage rather than requiring a backend. Make the app polished and fully functional end-to-end.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/cdcd4688-46e0-476f-852c-2289b9eaa82e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
