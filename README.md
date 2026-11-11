# Recipe App – Frontend

A responsive recipe-sharing application built with React, Vite, and Tailwind CSS. Users can explore recipes, search by title, view ingredients and cooking instructions, create accounts, publish recipes, and rate recipes shared by others.

This frontend communicates with a Node.js and Express backend using Axios and REST APIs.

## Features

- **User Authentication:** Register and log in using the backend authentication API.
- **Recipe Browsing:** Explore recipes in a responsive card-based layout.
- **Recipe Search:** Search recipes by title.
- **Recipe Details:** View recipe images, ingredients, directions, author information, and ratings.
- **Recipe Creation:** Add recipes with ingredients, directions, tags, preparation time, cooking time, and difficulty.
- **Recipe Editing:** Edit your own recipes and optionally replace their images.
- **Recipe Deletion:** Delete recipes you have created.
- **Image Uploads:** Upload recipe images through the backend's Cloudinary integration.
- **Interactive Ratings:** Submit and update star ratings from 1 to 5.
- **Recipe Information:** Display average ratings, rating counts, preparation time, cooking time, and difficulty.
- **Share Recipes:** Copy recipe links.
- **Print Support:** Print recipe details.
- **Protected Routes:** Require authentication before accessing recipe creation and editing pages.
- **Responsive UI:** Built with Tailwind CSS for different screen sizes.

## Tech Stack

**Frontend**
- React 19
- Vite 7
- Tailwind CSS 4
- React Router DOM 7
- Axios
- React Icons

**Backend Integration**
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Cloudinary

## Project Structure

```text
recipe_app_frontend/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── components/
│   ├── contexts/
│   ├── pages/
│   │   ├── AddRecipe.jsx
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── RecipeDetail.jsx
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.cjs
├── vite.config.js
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/kishan1801/recipe_app_frontend.git
cd recipe_app_frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend connection

The frontend uses an Axios instance to communicate with the backend.

Configure the backend API base URL in:

```text
src/api/axiosInstance.js
```

Make sure the backend server is running and accessible before using the application.

Backend repository:

[Recipe App Backend](https://github.com/kishan1801/1-recipe-app-backend)

### 4. Start the development server

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

### 5. Build for production

```bash
npm run build
```

### 6. Preview the production build

```bash
npm run preview
```

## Application Routes

| Route | Description | Access |
|---|---|---|
| `/` | Browse all recipes | Public |
| `/recipe/:id` | View recipe details | Public |
| `/login` | User login | Public |
| `/register` | Create an account | Public |
| `/add` | Add a new recipe | Authenticated |
| `/edit-recipe/:id` | Edit an existing recipe | Authenticated |

## Authentication and Authorization

- Users can register and log in through the backend API.
- JWT tokens are used for authenticated requests.
- Protected frontend routes redirect unauthenticated users to the login page.
- Recipe ownership is checked by the backend before allowing updates or deletions.

## Recipe Management

Users can create and manage recipes with:

- Recipe title
- Ingredients
- Cooking directions
- Recipe image
- Tags
- Preparation time
- Cooking time
- Difficulty level (Easy, Medium, Hard)

Recipe details include author information, ingredients, cooking instructions, and rating information.

## Recipe Rating System

- Authenticated users can rate recipes from 1 to 5 stars.
- Users can update their existing ratings.
- Recipe authors cannot rate their own recipes.
- Average ratings and rating counts are retrieved from the backend.

## Author

**Kishan Kumar**

- GitHub: [kishan1801](https://github.com/kishan1801)
- Portfolio: [kishan-portfolio-4so.pages.dev](https://kishan-portfolio-4so.pages.dev/)
- LinkedIn: [Kishan Kumar](https://www.linkedin.com/in/kishan-kumar-23a2012a4)
