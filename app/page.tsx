import type { Metadata } from "next";
import Link from "next/link";
import { FiCalendar, FiClock } from "react-icons/fi";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site";
import { formatDate, getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  alternates: { canonical: `${SITE.url}/` },
};

const POST_SECTIONS = [
  { id: "ai", title: "AI" },
  { id: "life", title: "생활" },
  { id: "science", title: "과학" },
  { id: "math", title: "수학" },
  { id: "other", title: "기타" },
];

const LISTED_TITLES = POST_SECTIONS.filter(({ id }) => id !== "other").map(
  ({ title }) => title,
);

export default function HomePage() {
  const posts = getAllPosts();
  const sections = POST_SECTIONS.map((section) => ({
    ...section,
    posts: posts.filter((post) => {
      if (section.id === "other") {
        return !LISTED_TITLES.includes(post.category);
      }
      return post.category === section.title;
    }),
  })).filter((section) => section.posts.length > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: `${SITE.url}/`,
        name: SITE.name,
        description: SITE.description,
        inLanguage: "ko-KR",
        publisher: { "@id": `${SITE.url}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${SITE.url}/#person`,
        name: SITE.author.name,
        url: SITE.author.url,
        jobTitle: "Software Architect",
        knowsAbout: ["LLM", "AI 에이전트", "소프트웨어 아키텍처", "시스템 설계"],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="container">
        <section className="hero">
          <h1>{SITE.name}</h1>
          <p>ai가 글을 너무 많이써서 귀한 인간 자료 남기기용</p>
        </section>

        {sections.length > 0 && (
          <nav className="category-nav" aria-label="글 카테고리">
            {sections.map(({ id, title }) => (
              <a key={id} href={`#${id}`}>
                {title}
              </a>
            ))}
          </nav>
        )}

        {sections.map(({ id, title, posts }) => (
          <section key={id} id={id} aria-labelledby={`${id}-heading`} className="category-section">
            <h2 id={`${id}-heading`} className="category-section__title">
              {title}
            </h2>
            <div className="post-list">
              {posts.map((post) => (
                <article key={post.slug} className="post-item">
                  <div className="post-meta">
                    <span>
                      <FiCalendar aria-hidden="true" />
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                    </span>
                    <span>
                      <FiClock aria-hidden="true" />
                      {post.readingTime}분
                    </span>
                  </div>

                  <h3 className="post-item__title">
                    <Link href={`/posts/${post.slug}/`}>{post.title}</Link>
                  </h3>

                  <p className="post-item__excerpt">{post.description}</p>

                  {post.tags.length > 0 ? (
                    <ul className="tag-list">
                      {post.tags.map((tag) => (
                        <li key={tag} className="tag">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
