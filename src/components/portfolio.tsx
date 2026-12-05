"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projectCategories, projects, type ProjectCategory } from "@/data/projects";

export function Portfolio() {
  const [category, setCategory] = useState<ProjectCategory>("All Work");
  const visibleProjects = category === "All Work" ? projects : projects.filter((project) => project.category === category);
  return (
    <>
      <div className="filter-list portfolio-filters" role="group" aria-label="Project category">
        {projectCategories.map((item) => (
          <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>
            {item}<span aria-hidden="true">{item === "All Work" ? projects.length : projects.filter((project) => project.category === item).length}</span>
          </button>
        ))}
      </div>
      <div className="portfolio-results">
        <p aria-live="polite" aria-atomic="true">Showing {visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"} · {category}</p>
        <p>A selection of websites and demo projects.</p>
      </div>
      <div className="portfolio-grid">
        {visibleProjects.map((project) => (
          <article className="portfolio-card" key={project.id}>
            <a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Explore ${project.name} (opens in a new tab)`}>
              <div className={`portfolio-media${project.mobile ? " portfolio-media-mobile" : ""}`}>
                <div className={project.mobile ? "portfolio-phone" : `portfolio-screenshot${project.image ? " portfolio-screenshot-full" : ""}`}>
                  <Image src={`/images/projects/${project.image ?? `${project.id}.webp`}`} alt={`${project.name} ${project.mobile ? "mobile app" : "website"} preview`} fill sizes={project.mobile ? "180px" : "(max-width: 700px) 100vw, (max-width: 1050px) 50vw, 33vw"} />
                </div>
              </div>
              <div className="portfolio-card-body">
                <p className="portfolio-category">{project.category}</p>
                <h2>{project.name}</h2>
                <p className="portfolio-description">{project.description}</p>
                <span className="portfolio-visit">Explore project <ArrowUpRight size={18} aria-hidden="true" /></span>
              </div>
            </a>
          </article>
        ))}
      </div>
      <div className="portfolio-note">
        <p>Demo projects showcase product ideas using sample data. Explore the live previews to see the experience.</p>
        <Link href="/contact">Have a project in mind? Let’s talk <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </>
  );
}
