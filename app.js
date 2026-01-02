document.addEventListener("DOMContentLoaded", () => {

    const searchBtn = document.getElementById("search-btn");
    const usernameInput = document.getElementById("user-input");

    const easyCircle = document.querySelector(".easy-progress");
    const mediumCircle = document.querySelector(".medium-progress");
    const hardCircle = document.querySelector(".hard-progress");

    const easyLabel = document.getElementById("easy-label");
    const mediumLabel = document.getElementById("medium-label");
    const hardLabel = document.getElementById("hard-label");

    const cardsContainer = document.querySelector(".stats-cards");

    function validateUsername(username) {
        return /^[a-zA-Z0-9_-]{1,15}$/.test(username);
    }

    function updateProgress(solved, total, label, circle) {
        const degree = total === 0 ? 0 : (solved / total) * 360;
        circle.style.setProperty("--progress-degree", degree);
        label.textContent = `${solved}/${total}`;
    }

    async function fetchData(username) {
        try {
            searchBtn.textContent = "Loading...";
            searchBtn.disabled = true;

            const res = await fetch("http://localhost:3000/leetcode", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username })
            });

            const data = await res.json();
            if (!data.data.matchedUser) throw new Error("User not found");

            const all = data.data.allQuestionsCount;
            const solved = data.data.matchedUser.submitStats.acSubmissionNum;
            const subs = data.data.matchedUser.submitStats.totalSubmissionNum;

            updateProgress(
                solved.find(q => q.difficulty === "Easy").count,
                all.find(q => q.difficulty === "Easy").count,
                easyLabel,
                easyCircle
            );

            updateProgress(
                solved.find(q => q.difficulty === "Medium").count,
                all.find(q => q.difficulty === "Medium").count,
                mediumLabel,
                mediumCircle
            );

            updateProgress(
                solved.find(q => q.difficulty === "Hard").count,
                all.find(q => q.difficulty === "Hard").count,
                hardLabel,
                hardCircle
            );

            cardsContainer.innerHTML = subs.map(s => `
                <div class="card">
                    <h4>${s.difficulty} Submissions</h4>
                    <p>${s.submissions}</p>
                </div>
            `).join("");

        } catch (err) {
            alert(err.message);
        } finally {
            searchBtn.textContent = "Search";
            searchBtn.disabled = false;
        }
    }

    searchBtn.addEventListener("click", () => {
        const username = usernameInput.value.trim();
        if (!validateUsername(username)) {
            alert("Invalid username");
            return;
        }
        fetchData(username);
    });

});
