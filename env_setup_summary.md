I have set up your project to use `.env` files for managing sensitive information. Here's what I've done:

1.  **Installed `dotenv`:** I ran `npm install dotenv` to add the necessary package to your project.
2.  **Created `.env` file:** I created a `.env` file in the root of your project (`C:\Users\user\Desktop\node_proj\node_proj\.env`) with the following content:
    ```
    JWT_SECRET="your_jwt_secret_key_here"
    MONGO_URI="mongodb://localhost:27017/business_card_app"
    PORT=3000
    ```
    **Important:** You should replace `"your_jwt_secret_key_here"` with a strong, unique secret key for JWT. Also, adjust `MONGO_URI` and `PORT` if your MongoDB instance or desired port are different.
3.  **Configured `src/index.ts`:** I added `import 'dotenv/config';` at the very top of `src/index.ts`. This line ensures that the variables defined in your `.env` file are loaded into `process.env` when your application starts.

**How to use it:**
*   When you run your application (e.g., `npm start` or `node dist/index.js`), the `dotenv` package will automatically load the variables from the `.env` file.
*   These variables will then be accessible in your code via `process.env.VARIABLE_NAME` (e.g., `process.env.JWT_SECRET`).
*   **Security Best Practice:** Never commit your `.env` file to version control (e.g., Git). It should be listed in your `.gitignore` file to prevent sensitive information from being exposed.

This completes the setup for using `.env` files. Let me know if you have any other questions or tasks!