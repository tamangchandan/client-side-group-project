# EarthKind Foundation

- Shared Git repository: https://github.com/tamangchandan/client-side-group-project


An accessible, responsive charity showcase for community-led environmental campaigns. It includes a public campaign directory, project map, contribution form, member area, and campaign management page.

## Run the website

Open `index.html` in a modern browser. jQuery and all visual assets are stored in the project.

## Project structure

- `index.html`: home page.
- `html/causes.html`, `html/impact-map.html`, `html/donate.html`: public pages.
- `html/login.html`, `html/dashboard.html`, `html/admin.html`: member access and campaign management.
- `css/base.css`: shared colours, typography, and defaults.
- `css/layout.css`: site navigation, page sections, and footer layout.
- `css/components.css`: campaign cards, forms, maps, and account components.
- `css/responsive.css`: mobile layouts and reduced-motion preferences.
- `css/features.css`: progress indicators and page-specific details.
- `js/storage.js`: starter content and browser storage helpers.
- `js/main.js`: navigation, campaign filters, progressive reveals, form validation, account flows, and role guards.
- `js/jquery.min.js`: lecturer-provided jQuery 3.6.1 library used.
- `images/`: local illustrations, map artwork, background images, and favicons.

## Account access

Member: `member@earthkind.org` / `Welcome2026!`  
Campaign manager: `campaigns@earthkind.org` / `GrowTogether26`

Members can also create an account from the sign-in page. Accounts and contributions are saved in browser storage on the current device. This front-end project does not provide server-backed authentication or a payment processor; card fields are not submitted or saved.


## Team members and their Roles:

## Chandan Tamang 

- Foundation and home page 
- Created the repository, invited the team and built the landing page, index.html, with featured campaign cards and animated counters. 
- Wrote the shared CSS: base.css (colours, typography), layout.css (navigation, sections, footer), components.css (cards, forms, tables, account components) and        responsive.css (breakpoints at 850px and 650px, reduced-motion rule). 
- Added jquery.min.js and storage.js, which holds the starter data (4 campaigns, 2 demo accounts, 4 sample donations) and the read, save, login and logout helpers. - Wrote the opening of main.js: money formatting, HTML escaping, account navigation and the logout dialog. 

## Sanjay Gurung 

- Causes catalog 
- Built html/causes.html with a search box, a category filter and a live results grid, plus features.css (animated progress bars, milestone animations, dialog sizing). - Added the campaign images: clean.jpg, forest.svg, greenhabitat.jpg, teamseas.jpg, teamtrees.png. 
- Wrote the search and category filter and the three-step Explore impact button (milestones, funding breakdown, collapse) with aria-expanded for accessibility. 

## Palsang Tsomo Lama 

- Member access 
- Built html/login.html: log in and registration forms, accessible status messages, demo-account buttons and a logout dialog. Page 1 EarthKind Foundation - Team Contribution Summary
- Built html/dashboard.html, which shows total donated, causes supported, gifts made and the member's donation history. 
- Wrote the login, registration and session code, and the requireRole guard that redirects visitors who are signed out or not allowed on a page. 

## Anup Dangi 

- Giving, map and management 
- Built html/donate.html: donation form with live card preview, card-number grouping, MM/YY expiry check, field validation, supporter wall and receipt dialog. 
- Built html/impact-map.html with world-map.svg: four project pins placed from latitude and longitude, each showing project details. 
- Built html/admin.html: add, edit and delete campaigns plus a master donation ledger, limited to admins. 
- Wrote the final README.md with team roles and technical references.


## Map data

The offline country map uses Natural Earth 1:110m Admin-0 country boundary data, converted to a local SVG. Natural Earth data is public domain. Source: https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/
