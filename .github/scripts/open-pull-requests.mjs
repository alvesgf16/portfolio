export const pageSize = 100;

const openPullRequestsQuery = `
query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    pullRequests(states: OPEN, first: ${pageSize}) {
      pageInfo { hasNextPage }
      nodes {
        number
        isDraft
        isCrossRepository
        mergeable
        mergeStateStatus
        baseRefName
        headRefName
        headRefOid
        reviewDecision
        statusCheckRollup { state }
        reviewThreads(first: ${pageSize}) {
          pageInfo { hasNextPage }
          nodes { isResolved }
        }
      }
    }
  }
}`;

// The repository settings a merge depends on: where stacks merge to, and
// whether GitHub deletes a merged pull request's head branch.
export function repositorySettingsOf({ repository, gh }) {
  const settings = JSON.parse(
    gh(`repo view ${repository} --json defaultBranchRef,deleteBranchOnMerge`),
  );

  return {
    defaultBranch: settings.defaultBranchRef.name,
    deletesMergedBranches: settings.deleteBranchOnMerge,
  };
}

// A partial list could hide a stack member, so a list over one page of pull
// requests is truncated and nothing should merge.
export function openPullRequests({ repository, gh }) {
  const [owner, name] = repository.split("/");
  const response = JSON.parse(
    gh("api graphql", { owner, name, query: openPullRequestsQuery }),
  );
  const { pullRequests } = response.data.repository;

  return pullRequests.pageInfo.hasNextPage
    ? { isTruncated: true }
    : { isTruncated: false, pullRequests: pullRequests.nodes };
}
