# T3k_9 Systemz

**Build. Tinker. Innovate.**

Everett Pulskamp’s website for electronics, embedded systems, CAD, and software. The engineering log includes the MakoPad Mk1 and canENDR board layouts, robotics projects, and the T3k_9 Arkade.

## Run the site

Open [index.html](T3k_9_Systemz_Website_Code/index.html) in a browser after downloading or cloning the repository. No dependency install, build command, or backend is required. For static hosting, use `T3k_9_Systemz_Website_Code/` as the site root. Keep the file names and their capitalization intact.

## Site guide

| File or folder | Purpose |
| --- | --- |
| [index.html](T3k_9_Systemz_Website_Code/index.html) | Homepage, freelance availability and featured projects |
| [services.html](T3k_9_Systemz_Website_Code/services.html) | Services, deliverables and project inquiries |
| [projects/](T3k_9_Systemz_Website_Code/projects/) | Filterable archive, individual engineering logs and a reusable project template |
| [arkade/](T3k_9_Systemz_Website_Code/arkade/) | Nine standalone browser games |
| [about.html](T3k_9_Systemz_Website_Code/about.html) | Founder, robotics background and project history |
| [contact.html](T3k_9_Systemz_Website_Code/contact.html) | Questions, freelance briefs and collaborations |
| [boot.html](T3k_9_Systemz_Website_Code/boot.html) | Optional boot animation, available from the footer |
| [site.css](T3k_9_Systemz_Website_Code/site.css) and [site.js](T3k_9_Systemz_Website_Code/site.js) | Responsive layout, navigation, filters, board views and email drafts |

The contact form prepares a draft in the visitor’s email app. The visitor reviews and sends the email. **Copy draft** supports webmail. The site does not store form entries.

## Add a project

1. Copy [project-template.html](T3k_9_Systemz_Website_Code/projects/project-template.html) within the projects folder and give it a short lowercase filename.
2. Follow the notes at the top of the copy. Add its card to the archive and its project ID to `knownProjects` in `site.js`.
3. Check the category filter, question link, and any images on the new page.

The PCB illustrations are simplified views of KiCad fabrication data. Use the original project repositories for fabrication files.

## License

Original site material is covered by the [T3k_9 Systemz Non-Commercial Attribution License](LICENSE). Font licenses are included in [fonts/](T3k_9_Systemz_Website_Code/fonts/).
