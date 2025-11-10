I have applied the fixes to `test/setup.ts`:

*   Changed `beforeAll` to `before` and `afterAll` to `after` to align with Mocha's global function names.
*   Added a non-null assertion (`!`) to `mongoose.connection.db` to resolve the TypeScript warning.

Please try running the tests again using `npm test` and let me know if the errors are resolved.