# Abdul Ahad: portfolio

My portfolio as a full-stack software engineer in Lahore. It shows what I can do for a team, my internship work and my personal projects.

**Live site: https://abdulahad234.github.io**

## What is on the site

- **What I offer:** the kinds of work I can take on, each with an example
- **Work:** what I worked on as a Software Engineering Intern at Elite Techlogix
- **[RenovAR](https://github.com/AbdulAhad234/RenovAR-FYP):** an augmented reality furniture app, with a scrolling walkthrough and a full demo video
- **Qurbani Hisa Manager:** screenshots of a livestock share manager, and a calculator where you can try its cost rules
- **Qaswa Livestock Farms website:** the desktop and phone versions of a farm website
- **Skills, background and contact details,** with my resume as a PDF

The screenshots of Qurbani Hisa Manager use invented sample data.

## How it works

The site is plain HTML, CSS and JavaScript, with no framework and no build step.

- **Scroll movement:** `script.js` works out how far each section has moved through the window and passes that to the CSS as a variable. The CSS uses it to tilt, slide and scale the images.
- **Reveal animations:** an `IntersectionObserver` starts each animation once, when its section comes into view.
- **RenovAR walkthrough:** on larger screens, the phone stays in place and changes screen to match the step being read.
- **Cost calculator:** a bill is split by shares, and only between animals that had arrived by the date chosen. It runs entirely in the browser.
- **Accessibility:** animations switch off for visitors whose device asks for less motion, and the internship and project text can be read without JavaScript.

## Files

| File | Contents |
| --- | --- |
| `index.html` | All text and page structure |
| `style.css` | Colours, layout and animations |
| `script.js` | Scroll movement, project screens and cost calculator |
| `media/` | Screenshots and videos |
| `Abdul-Ahad-Resume.pdf` | My resume |

## Run it on your computer

```bash
git clone https://github.com/AbdulAhad234/AbdulAhad234.github.io.git
```

Open `index.html` in a browser. There is nothing to install.

The live site is served by GitHub Pages from the `main` branch.

## Contact

[Email](mailto:itsahad001@gmail.com) | [LinkedIn](https://www.linkedin.com/in/abdul-ahad-b04013314/) | [GitHub](https://github.com/AbdulAhad234)
