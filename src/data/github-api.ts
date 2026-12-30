export type GithubApiRepository = { id: number; owner: string; name: string; url: string };

type GithubApiResponse = { id: number; name: string; html_url: string; owner: { login: string } }[];

const PAGE_SIZE = 100; // GitHub's max

/** Every repo the token can access, read from GitHub. Most recently pushed first. */
export async function fetchGithubRepositories(token: string): Promise<GithubApiRepository[]> {
  const repositories: GithubApiRepository[] = [];

  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/user/repos?sort=pushed&per_page=${PAGE_SIZE}&page=${page}`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        // GitHub rejects requests without a user agent, and Workers don't send one by default
        "User-Agent": "cloudflare-worker",
      },
    });

    if (!response.ok) {
      throw new Error(`GitHub responded with ${response.status}`);
    }

    const results: GithubApiResponse = await response.json();
    repositories.push(
      ...results.map(({ id, name, html_url, owner }) => ({ id, owner: owner.login, name, url: html_url })),
    );

    if (results.length < PAGE_SIZE) {
      return repositories;
    }
  }
}
