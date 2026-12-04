import Link from "next/link";
import type { DongyeongProject } from "@/data/dongyeong";

const RATIOS = [2.25, 1.8, 1.5, 1.35, 1.08, 1.6, 1.45, 1.7, 1.1, 1.3, 1.6, 1.4];

// 원본 갤러리의 다양한 카드 높이와 독립된 하단 버튼을 유지한다.
// 생성 표지는 coverImage로 분리해 상세의 실제 앱 화면(image)을 보존한다.
export function WorkGallery({ projects }: { projects: DongyeongProject[] }) {
  return <section className="work-masonry" aria-label="Work Gallery">
    {projects.map((project, index) => {
      const href = project.href && !project.external ? project.href : `/projects/${project.slug}`;
      return <article className="work-tile" key={project.slug}>
        <Link href={href} className="work-tile-preview" aria-label={`${project.title} 상세 보기`}>
          <img src={project.coverImage} alt={`${project.title} — 반투명 3D 콘셉트 표지`} style={{ aspectRatio: RATIOS[index % RATIOS.length] }} loading={index < 3 ? "eager" : "lazy"} />
          <div className="work-tile-meta" data-position={index % 3 === 1 ? "top" : "bottom"}>
            <h2>{project.title}</h2><span>{project.year}</span>
          </div>
        </Link>
        <Link href={href} className="work-tile-action">View Project <span aria-hidden="true">↗</span></Link>
      </article>;
    })}
  </section>;
}
