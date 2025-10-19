document.addEventListener('DOMContentLoaded', () => {
    // --- API ---
    const API_BASE_URL = 'https://my-json-server.typicode.com/bpham9642/backend';
    const coursesApiUrl = `${API_BASE_URL}/courses`;
    const usersApiUrl = `${API_BASE_URL}/users`;

    // --- KHAI BÁO BIẾN DOM ---
    // Quản lý khóa học
    const courseList = document.getElementById('course-list');
    const openAddCourseModalBtn = document.getElementById('open-add-course-modal');
    const courseModal = document.getElementById('course-modal');
    const closeCourseModalBtn = document.getElementById('close-course-modal');
    const courseForm = document.getElementById('course-form');
    const courseNameInput = document.getElementById('course-name');
    const courseDescriptionInput = document.getElementById('course-description');
    const courseIdInput = document.getElementById('course-id');

    // Đăng nhập / Đăng ký
    const loginLink = document.getElementById('login');
    const loginModal = document.getElementById('login-modal');
    const closeLoginModalBtn = document.getElementById('close-login-modal');
    const loginForm = document.getElementById('login-form');
    const emailLoginInput = document.getElementById('email');
    const passwordLoginInput = document.getElementById('password');
    const usernameDisplay = document.getElementById('username-display');
    
    const registerLink = document.getElementById('register-link');
    const registerModal = document.getElementById('register-modal');
    const closeRegisterModalBtn = document.getElementById('close-register-modal');
    const registerForm = document.getElementById('register-form');
    const fullnameRegisterInput = document.getElementById('reg-fullname');
    const emailRegisterInput = document.getElementById('reg-email');
    const passwordRegisterInput = document.getElementById('reg-password');
    const comfirmPasswordRegisterInput = document.getElementById('reg-confirm-password');


    // --- LỚP HỌC (MODEL) ---
    class Course {
        constructor(id, name, description) {
            this.id = id;
            this.name = name;
            this.description = description;
        }

        render(index) {
            return `
              <tr>
                <td>${index}</td>
                <td>${this.name}</td>
                <td>${this.description}</td>
                <td>
                  <button class="action-button edit-button" data-id="${this.id}">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="action-button delete-button" data-id="${this.id}">
                    <i class="fas fa-trash-alt"></i>
                  </button>
                </td>
              </tr>
            `;
        }
    }

    // --- CÁC HÀM XỬ LÝ KHÓA HỌC ---
    const loadCourses = () => {
        fetch(coursesApiUrl)
            .then(response => response.json())
            .then(courses => {
                let html = "";
                courses.forEach((item, index) => {
                    const course = new Course(item.id, item.name, item.description);
                    html += course.render(index + 1);
                });
                courseList.innerHTML = html;
            })
            .catch(error => console.error("Lỗi khi tải khóa học:", error));
    };

    const openCourseModal = (mode = 'add', course = null) => {
        courseForm.setAttribute('data-mode', mode);
        if (mode === 'edit' && course) {
            courseIdInput.value = course.id;
            courseNameInput.value = course.name;
            courseDescriptionInput.value = course.description;
        } else {
            courseForm.reset();
            courseIdInput.value = '';
        }
        courseModal.style.display = 'block';
    };

    const closeCourseModal = () => {
        courseModal.style.display = 'none';
        courseForm.reset();
        courseForm.removeAttribute('data-mode');
    };

    const handleCourseFormSubmit = (event) => {
        event.preventDefault();
        
        const mode = courseForm.getAttribute('data-mode');
        const courseData = {
            name: courseNameInput.value,
            description: courseDescriptionInput.value
        };

        if (mode === 'edit') {
            const id = courseIdInput.value;
            fetch(`${coursesApiUrl}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(courseData)
            })
            .then(() => {
                alert('Cập nhật khóa học thành công!');
                closeCourseModal();
                loadCourses();
            })
            .catch(error => console.error("Lỗi khi cập nhật:", error));
        } else {
            courseData.id = Date.now().toString();
            fetch(coursesApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(courseData)
            })
            .then(() => {
                alert('Thêm khóa học thành công!');
                closeCourseModal();
                loadCourses();
            })
            .catch(error => console.error("Lỗi khi thêm mới:", error));
        }
    };
    
    const handleCourseListClick = (event) => {
        const editButton = event.target.closest('.edit-button');
        const deleteButton = event.target.closest('.delete-button');

        if (editButton) {
            const id = editButton.dataset.id;
            fetch(`${coursesApiUrl}/${id}`)
                .then(response => response.json())
                .then(course => openCourseModal('edit', course));
        }
        
        if (deleteButton) {
            const id = deleteButton.dataset.id;
            if (confirm('Bạn có chắc muốn xóa khóa học này không?')) {
                fetch(`${coursesApiUrl}/${id}`, { method: 'DELETE' })
                .then(() => {
                    alert('Xóa khóa học thành công!');
                    loadCourses();
                })
                .catch(error => console.error("Lỗi khi xóa:", error));
            }
        }
    };

    // --- CÁC HÀM XỬ LÝ AUTH ---
    const openLoginModal = () => loginModal.style.display = 'block';
    const closeLoginModal = () => loginModal.style.display = 'none';
    const openRegisterModal = () => registerModal.style.display = 'block';
    const closeRegisterModal = () => registerModal.style.display = 'none';
    
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const email = emailLoginInput.value;
            const password = passwordLoginInput.value;

            fetch(`${usersApiUrl}?email=${email}&password=${password}`)
                .then(response => response.json())
                .then(users => {
                    if (users.length > 0) {
                        alert('Đăng nhập thành công!');
                        closeLoginModal();
                        loginForm.reset();
                        usernameDisplay.textContent = `${users[0].fullname}`;
                    } else {
                        alert('Tài khoản hoặc mật khẩu chưa đúng');
                    }
                })
                .catch(error => console.error("Lỗi khi đăng nhập:", error));
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            if (passwordRegisterInput.value !== comfirmPasswordRegisterInput.value) {
                alert('Mật khẩu nhập lại không khớp!');
                return;
            }

            const users = await fetch(`${usersApiUrl}?email=${emailRegisterInput.value}`).then(response => response.json());
            
            if (users.length > 0) {
                alert('Email đăng ký đã tồn tại!');
                return;
            }

            const newUser = {
                id: Date.now().toString(),
                fullname: fullnameRegisterInput.value,
                email: emailRegisterInput.value,
                password: passwordRegisterInput.value,
            };

            await fetch(usersApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            })
            .then(response => response.json())
            .then(() => {
                alert('Đăng ký thành công! Vui lòng đăng nhập.');
                closeRegisterModal();
                registerForm.reset();
                openLoginModal();
            })
            .catch(error => console.error("Lỗi khi đăng ký:", error));
        });
    }

    // --- GÁN SỰ KIỆN ---
    openAddCourseModalBtn.addEventListener('click', () => openCourseModal('add'));
    closeCourseModalBtn.addEventListener('click', closeCourseModal);
    courseForm.addEventListener('submit', handleCourseFormSubmit);
    courseList.addEventListener('click', handleCourseListClick);

    loginLink.addEventListener('click', (e) => {
        e.preventDefault();
        openLoginModal();
    });

    registerLink.addEventListener('click', (e) => {
        e.preventDefault();
        closeLoginModal();
        openRegisterModal();
    });

    closeLoginModalBtn.addEventListener('click', closeLoginModal);
    closeRegisterModalBtn.addEventListener('click', closeRegisterModal);

    window.addEventListener('click', (event) => {
        if (event.target === courseModal) closeCourseModal();
        if (event.target === loginModal) closeLoginModal();
        if (event.target === registerModal) closeRegisterModal();
    });

    // --- KHỞI CHẠY LẦN ĐẦU ---
    loadCourses();
});