var PkmnSet = function (id, set, ivs, trName) {
    this.id = id;
    this.name = pkmnData[id].name;
    this.dex = pkmnData[id].dex;
    this.set = set;
    this.minIVs = ivs;
    this.maxIVs = ivs;
    if (typeof ivs == "object") {
        this.minIVs = ivs[0];
        this.maxIVs = ivs[1];
    }
    else if (typeof ivs == "number") {
        this.minIVs = ivs;
        this.maxIVs = ivs;
    }
    else {
        this.minIVs = pkmnData[id].sets[set].ivs[0];
        this.maxIVs = pkmnData[id].sets[set].ivs[1];
    }
    this.trNames = [];
    if (typeof trName == "string")
        this.trNames.push(trName);
    else if (typeof trName == "object")
        this.trNames = trName;
    this.item = pkmnData[id].sets[set].item;
    this.moves = pkmnData[id].sets[set].moves;
    this.rows = undefined;
    this.table = undefined;
};

PkmnSet.prototype.addIV = function (iv) {
    if (iv < this.minIVs)
        this.minIVs = iv;
    else if (iv > this.maxIVs)
        this.maxIVs = iv;
};

PkmnSet.prototype.addNames = function (names) {
    for (var i = 0; i < names.length; i++)
        this.trNames.push(names[i]);
};

PkmnSet.prototype.getExport = function () {
    var ret = this.name;
    if (this.item != undefined && this.item != "" && this.item != "---")
        ret += " @ " + this.item;
    ret += "\nAbility: " + pkmnData[this.id].abilities[0];
    ret += "\nLevel: 50";
    ret += "\nEVs: ";
    var statNames = ["HP", "Atk", "Def", "SpA", "SpD", "Spe"];
    var addSlash = false;
    for (var i = 0; i < 6; i++) {
        if (pkmnData[this.id].sets[this.set].stats[i] > 0) {
            if (addSlash)
                ret += " / ";
            ret += pkmnData[this.id].sets[this.set].stats[i] + " " + statNames[i];
            addSlash = true;
        }
    }
    if (pkmnData[this.id].sets[this.set].nature.toLowerCase() == "random")
        ret += "\nSerious Nature";
    else
        ret += "\n" + pkmnData[this.id].sets[this.set].nature + " Nature";
    if (this.maxIVs != 31) {
        ret += "\nIVs: ";
        for (var i = 0; i < 6; i++) {
            if (i > 0)
                ret += " / ";
            ret += this.maxIVs + " " + statNames[i];
        }
    }

    for (var i = 0; i < this.moves.length; i++)
        ret += "\n- " + this.moves[i];
    return ret;
};

PkmnSet.prototype.getSprite = function () {
    var ret = document.createElement("img");
    ret.src = getPkmnIcon(this.dex);
    return ret;
};

// obsolete
PkmnSet.prototype.buildSmallTable = function () {
    if (this.row)
        this.row.remove();
    var ret = document.createElement("table");
    ret.insertRow();
    ret.insertRow();
    // Pokemon menu icon, courtesy of Serebii
    ret.rows[0].insertCell();
    ret.rows[0].cells[0].rowSpan = 2;
    ret.rows[0].cells[0].appendChild(this.getSprite());
    // The Pokemon's name
    ret.rows[0].insertCell();
    ret.rows[0].cells[1].colSpan = 2;
    ret.rows[0].cells[1].innerText = this.name;
    // The item
    ret.rows[0].insertCell();
    ret.rows[0].cells[2].colSpan = 2;
    ret.rows[0].cells[2].innerText = this.item;
    // moves
    for (var i = 0; i < this.moves.length; i++) {
        ret.rows[1].insertCell();
        ret.rows[1].cells[i].innerText = this.moves[i];
    }
    this.row = ret;
    return ret;
};

PkmnSet.prototype.buildRows = function (id) {
    this.destroyRows();

    var ret = [document.createElement("tr"), document.createElement("tr"), document.createElement("tr")];
    // Pokemon menu icon, courtesy of Serebii
    ret[0].insertCell();
    ret[0].cells[0].rowSpan = 3;
    ret[0].cells[0].classList.add("icon");
    ret[0].cells[0].appendChild(this.getSprite());
    // The Pokemon's name
    ret[0].insertCell();
    //ret[0].cells[1].colSpan = 2;
    ret[0].cells[1].classList.add("strong");
    ret[0].cells[1].innerText = this.name;
    // The item
    ret[0].insertCell();
    //ret[0].cells[2].colSpan = 2;
    ret[0].cells[2].innerText = this.item;
    // moves
    for (var i = 0; i < this.moves.length; i++) {
        ret[1 + Math.floor(i / 2)].insertCell();
        ret[1 + Math.floor(i / 2)].cells[i % 2].innerText = this.moves[i];
    }
    // Display button
    ret[0].insertCell()
    ret[0].cells[3].rowSpan = 3;
    ret[0].cells[3].classList.add("spacing");
    var button = document.createElement("button");
    button.innerText = "Show\n==>";
    button.onclick = function () {
        showSet(id);
    };
    ret[0].cells[3].appendChild(button);

    this.rows = ret;
    return ret;
};

PkmnSet.prototype.buildTable = function (id) {
    var ret = document.createElement("table");
    ret.classList.add("focus-table");
    ret.insertRow();
    // Pokemon menu icon, courtesy of Serebii
    ret.rows[0].insertCell();
    ret.rows[0].cells[0].classList.add("icon");
    ret.rows[0].cells[0].appendChild(this.getSprite());
    // The Pokemon's name
    ret.rows[0].insertCell();
    ret.rows[0].cells[1].classList.add("pkmn-name");
    ret.rows[0].cells[1].innerText = this.name;
    // The Pokemon's typing
    ret.rows[0].insertCell();
    ret.rows[0].cells[2].classList.add("spacing");
    for (var i = 0; i < pkmnData[this.id].types.length; i++) {
        var img = document.createElement("img");
        img.src = getTypeIcon(pkmnData[this.id].types[i].toLowerCase());
        img.alt = pkmnData[this.id].types[i];
        ret.rows[0].cells[2].appendChild(img);
    }
    // Possible abilities
    ret.rows[0].insertCell();
    ret.rows[0].cells[3].classList.add("spacing");
    ret.rows[0].cells[3].innerText = "Ability: " + pkmnData[this.id].abilities[0];
    if (pkmnData[this.id].abilities.length > 1)
        ret.rows[0].cells[3].innerText += " or " + pkmnData[this.id].abilities[1];

    ret.insertRow();
    // item
    ret.rows[1].insertCell();
    ret.rows[1].cells[0].colSpan = 2;
    ret.rows[1].cells[0].innerText = this.item;
    // Nature
    ret.rows[1].insertCell();
    ret.rows[1].cells[1].colSpan = 2;
    ret.rows[1].cells[1].innerText = pkmnData[this.id].sets[this.set].nature + " nature";

    ret.insertRow();
    // moves
    ret.rows[2].insertCell();
    ret.rows[2].cells[0].colSpan = 2;
    var moveTable = document.createElement("table");
    for (var i = 0; i < 2; i++) {
        moveTable.insertRow();
        moveTable.rows[i].insertCell();
        moveTable.rows[i].cells[0].classList.add("spacing");
        moveTable.rows[i].cells[0].innerText = this.moves[i * 2];
        moveTable.rows[i].insertCell();
        moveTable.rows[i].cells[1].classList.add("spacing");
        moveTable.rows[i].cells[1].innerText = this.moves[i * 2 + 1];
    }
    ret.rows[2].cells[0].appendChild(moveTable);

    // stats
    ret.rows[2].insertCell();
    ret.rows[2].cells[1].colSpan = 2;
    var statTable = document.createElement("table");
    var statNames = ["", "HP", "Atk", "Def", "SpA", "SpD", "Spe"];
    statTable.insertRow();
    for (var i = 0; i < 7; i++) {
        statTable.rows[0].insertCell();
        statTable.rows[0].cells[i].classList.add("spacing-minor");
        statTable.rows[0].cells[i].innerText = statNames[i];
    }
    statTable.insertRow();
    statTable.rows[1].insertCell();
    statTable.rows[1].cells[0].classList.add("spacing-minor");
    statTable.rows[1].cells[0].innerText = "EVs";
    for (var i = 0; i < 6; i++) {
        statTable.rows[1].insertCell();
        statTable.rows[1].cells[i + 1].classList.add("spacing-minor");
        statTable.rows[1].cells[i + 1].innerText = pkmnData[this.id].sets[this.set].stats[i];
    }
    statTable.insertRow();
    statTable.rows[2].insertCell();
    statTable.rows[2].cells[0].classList.add("spacing-minor");
    statTable.rows[2].cells[0].innerText = "Final";
    for (var i = 0; i < 6; i++) {
        statTable.rows[2].insertCell();
        statTable.rows[2].cells[i + 1].classList.add("spacing-minor");
        statTable.rows[2].cells[i + 1].innerText = calculateStat(this.id, this.set, i, this.minIVs, "min");
    }
    // If the min and max IV values are not equal, add another row to the stat table to show the range
    if (this.minIVs != this.maxIVs || pkmnData[this.id].sets[this.set].nature == "Random") {
        statTable.insertRow();
        statTable.rows[3].insertCell();
        statTable.rows[3].cells[0].classList.add("spacing-minor");
        statTable.rows[2].cells[0].innerText = "Min value";
        statTable.rows[3].cells[0].innerText = "Max value";
        for (var i = 0; i < 6; i++) {
            statTable.rows[3].insertCell();
            statTable.rows[3].cells[i + 1].classList.add("spacing-minor");
            statTable.rows[3].cells[i + 1].innerText = calculateStat(this.id, this.set, i, this.maxIVs, "max");
        }
    }
    ret.rows[2].cells[1].appendChild(statTable);

    // export button
    ret.insertRow();
    ret.rows[3].insertCell();
    ret.rows[3].cells[0].colSpan = 4;
    button = document.createElement("button");
    button.innerText = "Get Showdown export for damage calc";
    button.onclick = function () {
        displayExportable(id);
    };
    ret.rows[3].cells[0].appendChild(button);

    this.table = ret;
    return ret;
};


PkmnSet.prototype.destroyTable = function () {
    if (this.table)
        this.table.remove();
};

PkmnSet.prototype.destroyRows = function () {
    if (this.rows) {
        for (var i = 0; i < this.rows.length; i++) {
            this.rows[i].remove();
        }
    }
};

PkmnSet.prototype.destroyAll = function () {
    this.destroyRows();
    this.destroyTable();
};
