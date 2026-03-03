const container = document.querySelector('#postsContainer');
const loader = document.querySelector('#loader');
const logContainer = document.querySelector('#consoleLogs');
const searchInput = document.querySelector('#searchInput');
const form = document.querySelector('#postForm');

const STORAGE_KEY = "localPosts";
let allPosts = [];

// local storage
function getLocalPosts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveLocalPosts(posts) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

// log
function customLog(message, isError = false) {
    const time = new Date().toLocaleTimeString();
    const color = isError ? 'red' : 'green';
    logContainer.innerHTML += `<span style="color:${color}">[${time}] ${message}</span><br>`;
    logContainer.scrollTop = logContainer.scrollHeight;
}

// get posts
async function getPosts(btn) {
    container.innerHTML = '';
    loader.style.display = 'block';
    if(btn) btn.disabled = true;

    customLog('Fetching posts...');

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const serverPosts = await response.json();

        const localPosts = getLocalPosts();
        allPosts = [...localPosts, ...serverPosts];

        renderPosts(allPosts);
        customLog('Posts loaded successfully!');
    } catch (err) {
        customLog(`Error fetching posts: ${err.message}`, true);
    } finally {
        loader.style.display = 'none';
        if(btn) btn.disabled = false;
    }
}

// render
function renderPosts(posts) {
    container.innerHTML = '';

    posts.forEach(post => {
        const postDiv = document.createElement('div');
        postDiv.className = 'post-item';

        postDiv.innerHTML = `
            <div class="post-meta">USER ID: ${post.userId || 'local'} | POST ID: ${post.id || '—'}</div>
            <h4>${post.title}</h4>
            <p>${post.body}</p>
            <button class="delete-btn">Удалить</button>
        `;

        // Удаление
        postDiv.querySelector('.delete-btn').addEventListener('click', () => {
            allPosts = allPosts.filter(p => p !== post);
            renderPosts(allPosts);
            // сохраняем только локальные посты
            saveLocalPosts(allPosts.filter(p => p.local));
            customLog(`Post removed`);
        });

        container.appendChild(postDiv);
    });
}

// create post
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.querySelector('#titleInput').value.trim();
    const body = document.querySelector('#bodyInput').value.trim();

    if (!title || !body) return alert('Заполните оба поля!');

    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ title, body })
        });

        if(!response.ok) throw new Error('Ошибка создания поста');
        const data = await response.json();

        // добавляем флаг local
        const localPost = { ...data, local: true };
        allPosts.unshift(localPost);

        // сохраняем локально
        saveLocalPosts(allPosts.filter(p => p.local));
        renderPosts(allPosts);

        form.reset();
        customLog(`Post created locally! ID: ${data.id}`);
    } catch (err) {
        customLog(err.message, true);
    }
});

// search
searchInput.addEventListener('input', () => {
    const value = searchInput.value.toLowerCase().trim();
    const filtered = allPosts.filter(p => p.title.toLowerCase().includes(value));
    renderPosts(filtered);
});

// init
document.addEventListener('DOMContentLoaded', () => getPosts());