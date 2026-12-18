const field = document.querySelector("input");
field.value = new URLSearchParams(location.search).get("word");
field.select();
document.querySelector("form").onsubmit = (e) => {
  e.preventDefault();
  window.saveWord(field.value);
};
