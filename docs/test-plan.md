# Test Plan

Use a local development database or a disposable test database. Run `npm run seed` before the first test run. Import `postman/Campus-Lost-and-Found.postman_collection.json` and execute its requests in order. The collection uses variables to store JWTs and generated IDs.

| ID | Scenario | Expected result |
|---|---|---|
| T01 | Health check | 200 and status `ok` |
| T02 | Register a new user | 201 and JWT returned |
| T03 | Login with valid credentials | 200 and JWT returned |
| T04 | Login with invalid credentials | 401 |
| T05 | List all reports | 200 and item array |
| T06 | Retrieve one report by ID | 200 and matching item |
| T07 | Create report with valid data | 201 and new item ID |
| T08 | Update own report | 200 and updated fields |
| T09 | Create report with invalid data | 400 |
| T10 | Retrieve own listings | 200 |
| T11 | Submit claim for an open found item | 201 and pending claim |
| T12 | Retrieve own claims | 200 |
| T13 | Admin retrieves claims | 200 |
| T14 | Admin approves claim | 200; claim approved and item claimed |
| T15 | Admin statistics | 200 and count fields |
| T16 | Admin endpoint without token | 401 |
| T17 | Admin endpoint with student token | 403 |
| T18 | Owner deletes own test report | 200 |
| T19 | Keyword/category/location/type filters | Only matching reports returned |
| T20 | Image upload over 3 MB / unsupported type | 413 / 400 |
| T21 | User attempts to update another user's item | 403 |

## Evidence protocol

For every test actually run, record the date, environment, request, expected result, actual HTTP status, actual result, pass/fail and screenshot filename in `test-evidence.md`. The Postman collection contains automated assertions, but the test results only exist after the student runs it locally. Never fill in a pass result based on the expected result alone.
