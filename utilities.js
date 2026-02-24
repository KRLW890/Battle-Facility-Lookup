var eliminateChar = function (input, c) {
    temp = input.split(c)
    var ret = ""
    for (var i = 0; i < temp.length; i++)
        ret += temp[i];
    return ret
};
var convertName = function (input) {
    output = input.split("\n")[0]
    output = eliminateChar(output, " ");
    output = eliminateChar(output, "-");
    output = eliminateChar(output, ":");
    output = eliminateChar(output, "'");
    output = eliminateChar(output, ".");
    output = eliminateChar(output, " ");
    output = output.toLowerCase();
    return output;
};


var Pool = function (names, range, ivs, pool, excludeFromSearch) {
    this.names = names;
    this.range = range;
    this.ivs = ivs;
    this.pool = pool;
    if (typeof range != "object" || typeof ivs != "number" || !pool) {
        console.log("entry error: " + names);
    }
    this.excludeFromSearch = excludeFromSearch || false;
};

var TClass = function (type, names, pools) {
    this.type = type;
    this.names = [];
    this.pools = pools || [];
    if (names != undefined) {
        for (var i = 0; i < names.length; i++) {
            this.names.push(names[i][0]);
            this[convertName(names[i][0])] = {
                pool: names[i][1],
                range: names[i][2],
                excludeFromSearch: names[i][3]
            };
        }
    }
};


var isElementInViewport = function(elem, parent) {
    if (!(elem instanceof Element)) {
        console.error("Invalid element provided.");
        return false;
    }

    const rect = elem.getBoundingClientRect();
    const offset = parent.getBoundingClientRect();
    const windowTop = 0//parent.scrollTop;
    const windowBottom = parent.offsetHeight //+ parent.scrollTop;

    return rect.top-offset.top >= windowTop && rect.bottom-offset.top <= windowBottom;
};

var copyToClipboard = function (elem) {
    elem.select();
    document.execCommand("copy");
};
