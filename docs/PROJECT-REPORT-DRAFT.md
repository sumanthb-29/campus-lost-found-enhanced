# Campus Lost and Found Portal — Project Report Draft

**Sai University — School of Computing and Data Science**  
**Course:** Web Technology and Internet Programming  
**Academic year:** 2026–2027  
**Project title:** Campus Lost and Found Portal  
**Project type:** Individual project  
**Student name / ID / section:** [Fill in]  
**Faculty / instructor:** [Fill in]  
**Submission date:** [Fill in]

> IMPORTANT: The assignment brief requires the prescribed Sai University project-report format. The uploaded two-page assignment brief did not include that template. This draft is content support only; transfer it into the official template supplied by the instructor.

## 1. Abstract
The Campus Lost and Found Portal is a responsive, database-driven web application intended to help campus members report lost and found belongings, search reports, submit claims for found items and track recovery requests. The frontend uses HTML5, CSS3 and JavaScript ES6+. The backend uses Node.js and Express.js, and MongoDB provides persistent storage. Authentication, role-based administration, item management and a claim review workflow are included.

## 2. Problem Statement
Students may lose belongings around campus, while people who find those items may not know their owners. Information shared through informal channels can be difficult to search and track. A centralized portal can organize item reports and provide a consistent claim process.

## 3. Objectives
1. Provide a responsive home page showing recent lost/found reports.
2. Allow users to register, log in and log out.
3. Allow authenticated users to report lost or found items, including optional images.
4. Support keyword, category, location and listing-type search, with date sorting.
5. Allow users to submit claims for found items and view claim status.
6. Allow administrators to review claims, manage listings and update item status.
7. Store application records in a persistent MongoDB database.
8. Verify REST endpoints with Postman and maintain source code in Git/GitHub.

## 4. Scope and Users
The system has student/user and administrator roles. Public visitors can browse listings. Authenticated users can create and manage their own listings and submit claims. Administrators can review claims, manage all listings and view basic statistics.

## 5. Technology Stack
- Frontend: HTML5, CSS3, JavaScript ES6+ (DOM, events, Fetch API, async/await).
- Backend: Node.js and Express.js.
- Database: MongoDB with Mongoose.
- Authentication: bcrypt password hashing and JSON Web Tokens.
- API testing: Postman collection under `postman/`.
- Version control: Git and GitHub (student must create and provide repository URL).
- Deployment: approved cloud hosting platform (student must deploy and provide the live URL).

## 6. System Design
Explain the browser/API/database architecture using `architecture.md`. Include the generated Mermaid architecture diagram in this report if the prescribed template permits it. Explain route and middleware responsibilities.

## 7. Database Design
Describe the Users, Items and Claims collections, their fields, indexes and relationships using `database.md`. Include the ER diagram if permitted by the official template.

## 8. Implementation
Describe the actual implemented modules: authentication, item reporting, image upload, search and filters, dashboards, claim submission/review, administrator statistics and duplicate-title warning. Refer to the source files in the project structure. Add screenshots captured from your own running application; do not use placeholder or generated screenshots as runtime evidence.

## 9. Testing
Use `test-plan.md` and the Postman collection. Add actual HTTP status codes, results and screenshots to `test-evidence.md`. Clearly report any failed or untested scenarios. Do not state that the application has passed tests until you have run them.

## 10. Deployment
Describe your actual host, database hosting, environment variables and deployment URL. If you have not deployed it, state that honestly and complete deployment before final submission.

## 11. Results and Discussion
[Fill after running the project. Include observed results, test coverage, performance observations and limitations.]

## 12. Limitations and Future Work
Possible future improvements include email notifications, cloud image storage, richer analytics, pagination, stronger automated test coverage and production-grade session/token handling. Distinguish planned features from implemented ones.

## 13. Conclusion
[Summarize what you personally implemented, verified and learned.]

## 14. References
List the official documentation and learning resources actually consulted (for example Node.js, Express, MongoDB, Mongoose, MDN and Postman documentation). Include access dates if required by the university template.

## 15. AI-use Disclosure
Use `ai-disclosure.md` as a starting point. State accurately which parts used AI assistance, what you changed and how you verified the work. Follow your instructor's disclosure policy.

## Appendix A — Submission details
- GitHub repository URL: [paste actual URL]
- Deployed application URL: [paste actual URL]
- Postman evidence folder / appendix: [add actual screenshots]
- Demo/viva date: [fill]
