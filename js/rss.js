/* Render items from an RSS feed */
async function renderRssFeed(feedUrl, containerId, maxItems = 5) {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const response = await fetch(feedUrl);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const xmlText = await response.text();
    const xmlDoc = new DOMParser().parseFromString(xmlText, "application/xml");

    if (xmlDoc.querySelector("parsererror")) {
      throw new Error("The feed contains invalid XML");
    }

    const items = [...xmlDoc.querySelectorAll("item")].slice(0, maxItems);

    if (items.length === 0) {
      container.replaceChildren(makeParagraph("No recent updates"));
      return;
    }

    const list = document.createElement("ul");
    list.className = "rss-list";

    for (const item of items) {
      const title = item.querySelector("title")?.textContent?.trim() || "Update";
      const link = item.querySelector("link")?.textContent?.trim() || "";
      const desc = item.querySelector("description")?.textContent?.trim() || "";
      const pubDate = item.querySelector("pubDate")?.textContent?.trim() || "";
      const formattedDate = formatDate(pubDate, true);

      const listItem = document.createElement("li");
      listItem.className = "rss-item";

      const header = document.createElement("div");
      header.className = "rss-item-header";

      const titleElement = document.createElement(link ? "a" : "span");
      titleElement.className = "rss-title";
      titleElement.textContent = title;

      // Only make a link for HTTP(S) URLs.
      if (link) {
        try {
          const safeUrl = new URL(link, window.location.href);
          if (safeUrl.protocol === "http:" || safeUrl.protocol === "https:") {
            titleElement.href = safeUrl.href;
          } else {
            titleElement.replaceWith(document.createElement("span"));
            titleElement.textContent = title;
          }
        } catch {
          titleElement.replaceWith(document.createElement("span"));
          titleElement.textContent = title;
        }
      }

      header.append(titleElement);

      if (formattedDate) {
        const dateElement = document.createElement("span");
        dateElement.className = "rss-date";
        dateElement.textContent = formattedDate;
        header.append(dateElement);
      }

      listItem.append(header);

      if (desc) {
        const description = document.createElement("p");
        description.className = "rss-desc";
        description.textContent = desc;
        listItem.append(description);
      }

      list.append(listItem);
    }

    container.replaceChildren(list);
  } catch (err) {
    console.error(`Failed to load feed from ${feedUrl}:`, err);
    container.replaceChildren(makeParagraph("Unable to load update feed."));
  }
}

function makeParagraph(text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  return paragraph;
}

function formatDate(dateString, includeTime = false) {
  const dateObj = new Date(dateString);
  if (Number.isNaN(dateObj.getTime())) return "";

  const options = {
    year: "numeric",
    month: "numeric",
    day: "numeric"
  };

  if (includeTime) {
    options.hour = "2-digit";
    options.minute = "2-digit";
  }

  return dateObj.toLocaleString(undefined, options);
}

document.addEventListener("DOMContentLoaded", () => {
  renderRssFeed("feed.xml", "siteRssContainer", 5);
});