import { normalizeUrl } from "@/lib/url";

const TOKEN_REGEX = /{(url|urlEncoded|pathname|slug)}/g;

export function resolveCommentUrl(options: {
  feedCommentUrl?: string | null;
  articleUrl: string;
  commentUrlPattern?: string | null;
}): string | null {
  const direct = normalizeUrl(options.feedCommentUrl);
  if (direct) {
    return direct;
  }

  return deriveCommentUrl(options.articleUrl, options.commentUrlPattern);
}

export function deriveCommentUrl(
  articleUrl: string,
  commentUrlPattern?: string | null,
): string | null {
  if (!commentUrlPattern) {
    return null;
  }

  const normalizedArticleUrl = normalizeUrl(articleUrl);
  if (!normalizedArticleUrl) {
    return null;
  }

  const article = new URL(normalizedArticleUrl);
  const slug = article.pathname.split("/").filter(Boolean).pop() ?? "";

  const rendered = commentUrlPattern.replace(
    TOKEN_REGEX,
    (_full, token: string) => {
      switch (token) {
        case "url":
          return article.toString();
        case "urlEncoded":
          return encodeURIComponent(article.toString());
        case "pathname":
          return article.pathname;
        case "slug":
          return slug;
        default:
          return "";
      }
    },
  );

  const absolute = rendered.startsWith("/")
    ? `${article.origin}${rendered}`
    : rendered;

  const normalized = normalizeUrl(absolute);
  if (!normalized) {
    return null;
  }

  const commentUrl = new URL(normalized);
  if (commentUrl.protocol !== "http:" && commentUrl.protocol !== "https:") {
    return null;
  }

  return normalized;
}
