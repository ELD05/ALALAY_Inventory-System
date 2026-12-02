var API_URL = "http://localhost:3000/api/register";

document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("registration-form");
  var submitButton = form.querySelector('button[type="submit"]');
  var passwordInput = document.getElementById("password");
  var confirmPasswordInput = document.getElementById("confirm-password");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var username = document.getElementById("username").value.trim();
    var password = passwordInput.value;
    var confirmPassword = confirmPasswordInput.value;

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      confirmPasswordInput.focus();
      return;
    }

    submitButton.disabled = true;

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: username,
        password: password,
        confirmPassword: confirmPassword,
      }),
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            return { ok: response.ok, data: data };
          });
      })
      .then(function (result) {
        if (result.ok && result.data.success) {
          alert("Registration successful. You can now sign in.");
          window.location.href = "login.html";
        } else {
          alert(result.data.message || "Registration failed. Please try again.");
          submitButton.disabled = false;
        }
      })
      .catch(function () {
        alert(
          "Cannot reach the server. Make sure the backend is running at http://localhost:3000.",
        );
        submitButton.disabled = false;
      });
  });
});
