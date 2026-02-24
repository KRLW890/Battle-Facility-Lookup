var addToAutocomplete = function (string, input) {
    add = document.createElement("li");
    add.classList.add("suggestion");
    add.innerText = string;
    add.onclick = function () {
        document.getElementById(input).value = string;
        document.getElementById(input).select();
    };
    document.getElementById("autocomplete").appendChild(add);
};

var fillAutocomplete = function (input) {
    var suggestions = [];
    if (input == "trainer-class")
        suggestions = classTree.search(document.getElementById(input).value).suggest();
    else if (input == "trainer-name")
        suggestions = nameTree.search(document.getElementById(input).value).suggest();
    else if (input == "pokemon")
        suggestions = pkmnTree.search(document.getElementById(input).value).suggest();
    else return false;

    var ac = document.getElementById("autocomplete");
    ac.innerHTML = "";
    ac.style.height = "";
    ac.sel = -1;

    for (var i = 0; i < suggestions.length; i++) {
        addToAutocomplete(suggestions[i], input);
    }

    if (ac.offsetHeight > 200)
        ac.style.height = "200px";
};

var showAutocomplete = function (input) {
    if (input == "pokemon" || input == "trainer-class" || input == "trainer-name") {
        var ac = document.getElementById("autocomplete");
        ac.current = input;
        ac.sel = -1;
        ac.innerHTML = "";
        ac.style.height = "";
        fillAutocomplete(input);
        var rect = document.getElementById(input).getBoundingClientRect();
        ac.style.width = (rect.width - 2) + "px";
        ac.style.left = rect.left + "px";
        ac.style.top = (rect.bottom - 1) + "px";
        ac.style.display = "block";
        if (ac.offsetHeight > 200)
            ac.style.height = "200px";
    }
};

var hideAutocomplete = function (input, exception) {
    var ac = document.getElementById("autocomplete");
    if (ac.current == input || (!input || input == "") && ac.current != exception) {
        ac.current = -1;
        ac.sel = -1;
        ac.innerHTML = "";
        ac.style.height = "";
        ac.style.display = "none";
    }
};

var onKeyPressAC = function (input, event) {
    var ac = document.getElementById("autocomplete");
    //enter
    if (event.keyCode == 13) {
        // If the user has scrolled down to one of the suggestions with arrow keys, enter just fills in the input, rather than searching
        if (ac.sel != -1 && ac.children.length > ac.sel && ac.children[ac.sel].innerText != "") {
            document.getElementById(input).value = ac.children[ac.sel].innerText;
            fillAutocomplete(input);
        }
        // Otherwise, enter just searches
        else search();
    }
    // down arrow
    else if (event.keyCode == 40) {
        if (ac.sel == -1 && ac.children.length > 0) {
            ac.sel = 0;
            ac.children[ac.sel].classList.add("selected");
        }
        else if (ac.sel < ac.children.length - 1) {
            ac.children[ac.sel].classList.remove("selected");
            ac.sel++;
            ac.children[ac.sel].classList.add("selected");
        }
        if (!isElementInViewport(ac.children[ac.sel], ac))
            ac.children[ac.sel].scrollIntoView(false);
    }
    // up arrow
    else if (event.keyCode == 38) {
        if (ac.sel != -1) {
            ac.children[ac.sel].classList.remove("selected");
            ac.sel--;
            if (ac.sel != -1) {
                ac.children[ac.sel].classList.add("selected");
                if (!isElementInViewport(ac.children[ac.sel], ac))
                    ac.children[ac.sel].scrollIntoView(true);
            }
        }
    }
    // any other key
    else {
        if (document.activeElement.id != input)
            hideAutocomplete("");
        else if (ac.current != input)
            showAutocomplete(input);
        else
            fillAutocomplete(input);
    }
};

