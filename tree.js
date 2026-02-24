const ALPHABET = [" ", "-", "'", ".", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z"];

var Tree = function ()
{
    this.type = "root";
    for (var i = 0; i < ALPHABET.length; i++)
        this[ALPHABET[i]] = undefined;
    this.branches = {};
    this.previous = "";
    this.current = "";
};

var Leaf = function (previous, next, payload, exclude) {
    this.type = "leaf";
    this.previous = previous;
    this.current = next;
    this.payload = payload;
    // Whether or not this element should be excluded from suggestions
    this.exclude = exclude || false;

    this.fullName = function () {
        return this.previous + this.current;
    }
};

var Branch = function (previous, next1, next2, payload1, payload2, exclude1, exclude2) {
    Tree.call(this);
    if (next1.length == 0) {
        Leaf.call(this, previous, "", payload1, exclude1);
        this[next2.charAt(0).toLowerCase()] = new Leaf(previous + next2.charAt(0), next2.substring(1, next2.length), payload2, exclude2);
    }
    else if (next2.length == 0) {
        Leaf.call(this, previous, "", payload2, exclude2);
        this[next1.charAt(0).toLowerCase()] = new Leaf(previous + next1.charAt(0), next1.substring(1, next1.length), payload1, exclude1);
    }
    else if (next1.charAt(0).toLowerCase() != next2.charAt(0).toLowerCase()) {
        Leaf.call(this, previous, "", undefined);
        this[next1.charAt(0).toLowerCase()] = new Leaf(previous + next1.charAt(0), next1.substring(1, next1.length), payload1, exclude1);
        this[next2.charAt(0).toLowerCase()] = new Leaf(previous + next2.charAt(0), next2.substring(1, next2.length), payload2, exclude2);
    }
    else {
        Leaf.call(this, previous, "", undefined, false);
        this[next1.charAt(0).toLowerCase()] = new Branch(previous + next1.charAt(0), next1.substring(1, next1.length), next2.substring(1, next2.length), payload1, payload2, exclude1, exclude2);
    }
    this.type = "branch";
};

Branch.prototype.add = function (previous, next, payload, exclude) {
    // First time a letter is used from this spot on the branch; immediate leaf
    if (this[next.charAt(0).toLowerCase()] == undefined)
        this[next.charAt(0).toLowerCase()] = new Leaf(previous + next.charAt(0), next.substring(1, next.length), payload, exclude);
    // The full word is already a branch, ie. Parasect -> Paras. Add the payload to the branch
    else if (this[next.charAt(0).toLowerCase()].type == "branch" && this[next.charAt(0).toLowerCase()].fullName().toLowerCase() == (previous + next).toLowerCase()) {
        this[next.charAt(0).toLowerCase()].payload = payload;
        this[next.charAt(0).toLowerCase()].exclude = exclude;
    }
    // A leaf has been found. Split it into a branch
    else if (this[next.charAt(0).toLowerCase()].type == "leaf") {
        var temp = this[next.charAt(0).toLowerCase()];
        this[next.charAt(0).toLowerCase()] = null;
        this[next.charAt(0).toLowerCase()] = new Branch(temp.previous, temp.current, next.substring(1, next.length), temp.payload, payload, temp.exclude, exclude);
    }
    // A branch has been found. Continue down the branch
    else
        this[next.charAt(0).toLowerCase()].add(previous + next.charAt(0), next.substring(1, next.length), payload, exclude);
};

Tree.prototype.add = function (string, payload, exclude) {
    // First time a letter is used from the root; immediate leaf
    if (this[string.charAt(0).toLowerCase()] == undefined)
        this[string.charAt(0).toLowerCase()] = new Leaf(string.charAt(0), string.substring(1, string.length), payload, exclude);
    // The full word is already a branch, ie. Parasect -> Paras. Add the payload to the branch
    else if (this[string.charAt(0).toLowerCase()].type == "branch" && this[string.charAt(0).toLowerCase()].fullName().toLowerCase() == string.toLowerCase()) {
        this[string.charAt(0).toLowerCase()].payload = payload;
        this[string.charAt(0).toLowerCase()].exclude = exclude;
    }
    // A leaf has been found. Split it into a branch
    else if (this[string.charAt(0).toLowerCase()].type == "leaf") {
        var temp = this[string.charAt(0).toLowerCase()];
        this[string.charAt(0).toLowerCase()] = null;
        this[string.charAt(0).toLowerCase()] = new Branch(temp.previous, temp.current, string.substring(temp.previous.length, string.length), temp.payload, payload, exclude);
    }
    // A branch has been found. Continue down the branch
    else
        this[string.charAt(0).toLowerCase()].add(string.charAt(0), string.substring(1, string.length), payload, exclude);
};

Tree.prototype.suggest = function () {
    var output = [];
    for (var i = 0; i < ALPHABET.length; i++) {
        if (this[ALPHABET[i]] != undefined) {
            var temp = this[ALPHABET[i]].suggest();
            for (var j = 0; j < temp.length; j++)
                output.push(temp[j]);
        }
    }
    return output;
};

Branch.prototype.suggest = function () {
    var output = [];
    if (this.payload != undefined && !this.exclude)
        output.push(this.previous);
    for (var i = 0; i < ALPHABET.length; i++) {
        if (this[ALPHABET[i]] != undefined) {
            var temp = this[ALPHABET[i]].suggest();
            for (var j = 0; j < temp.length; j++)
                output.push(temp[j]);
        }
    }
    return output;
};

Leaf.prototype.suggest = function () {
    if (!this.exclude)
        return [this.previous + this.current];
    else return [];
};

Leaf.prototype.search = function () {
    return this;
};

Branch.prototype.search = function (previous, next) {
    if ((previous + next).toLowerCase() == (this.previous + this.current).toLowerCase() ||
        this[next.charAt(0).toLowerCase()] == undefined)
        return this;
    else
        return this[next.charAt(0).toLowerCase()].search(previous + next.charAt(0), next.substring(1, next.length));
};

Tree.prototype.search = function (string) {
    if (this[string.charAt(0).toLowerCase()] == undefined)
        return this;
    else
        return this[string.charAt(0).toLowerCase()].search(string.charAt(0), string.substring(1, string.length));
};