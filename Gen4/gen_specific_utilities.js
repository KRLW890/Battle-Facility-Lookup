var calculateStat = function (pkmn, set, stat, iv) {
    level = 50;
    base = pkmnData[pkmn].stats[stat];
    ev = pkmnData[pkmn].sets[set].stats[stat];
    nature = pkmnData[pkmn].sets[set].nature;
    natureCalc = 1;
    if (stat == 1) {
        if (nature == "Lonely" || nature == "Adamant" || nature == "Naughty" || nature == "Brave")
            natureCalc = 1.1;
        if (nature == "Bold" || nature == "Modest" || nature == "Calm" || nature == "Timid")
            natureCalc = 0.9;
    }
    else if (stat == 2) {
        if (nature == "Bold" || nature == "Impish" || nature == "Lax" || nature == "Relaxed")
            natureCalc = 1.1;
        if (nature == "Lonely" || nature == "Mild" || nature == "Gentle" || nature == "Hasty")
            natureCalc = 0.9;
    }
    else if (stat == 3) {
        if (nature == "Modest" || nature == "Mild" || nature == "Rash" || nature == "Quiet")
            natureCalc = 1.1;
        if (nature == "Adamant" || nature == "Impish" || nature == "Careful" || nature == "Jolly")
            natureCalc = 0.9;
    }
    else if (stat == 4) {
        if (nature == "Calm" || nature == "Gentle" || nature == "Careful" || nature == "Sassy")
            natureCalc = 1.1;
        if (nature == "Naughty" || nature == "Lax" || nature == "Rash" || nature == "Naive")
            natureCalc = 0.9;
    }
    else if (stat == 5) {
        if (nature == "Timid" || nature == "Hasty" || nature == "Jolly" || nature == "Naive")
            natureCalc = 1.1;
        if (nature == "Brave" || nature == "Relaxed" || nature == "Quiet" || nature == "Sassy")
            natureCalc = 0.9;
    }

    if (stat == 0)
        return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
    else
        return Math.floor((Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5) * natureCalc);
};

var getPkmnIcon = function (id) {
    return "https://www.serebii.net/pokedex-dp/icon/" + id + ".gif";
};
var getTypeIcon = function (id) {
    return "https://www.serebii.net/pokedex-bw/type/" + id + ".gif";
};

var modifySets = function (sets) {
    if (document.getElementById("arcade").checked || document.getElementById("castle").checked) {
        for (var i = 0; i < sets.length; i++) {
            sets[i].item = "---";
        }
    }
};

var checkForBossByStreak = function (streak) {
    if (streak != 21 && streak != 49)
        return false;

    var name = "Palmer";
    document.getElementById("trainer-class").value = "Tower Tycoon";
    if (document.getElementById("arcade").checked) {
        name = "Dahlia";
        document.getElementById("trainer-class").value = "Arcade Star";
    }
    else if (document.getElementById("castle").checked) {
        name = "Darach";
        document.getElementById("trainer-class").value = "Castle Valet";
    }
    document.getElementById("trainer-name").value = name;
    /*
    var gameId = "";
    if (name == "Palmer" && document.getElementById("dp").checked)
        gameId = " 0";
    else if (name == "Palmer" && document.getElementById("pthgss").checked)
        gameId = " 1";
    */

    return name; //+ " " + ((streak - 0) + 1) + gameId;
};

var checkForBossByName = function (name, type) {
    var ret = {
        isBoss: false,
        name: "",
        type: ""
    };
    var classErrorNote = false;
    // if the name is undefined but the streak is not, go ahead and fill in the information
    if ((!name || !name.payload) || (!type || !type.payload)) {
        name = checkForBossByStreak(document.getElementById("streak").value);
        if (name) {
            ret.name = name;
            name = nameTree.search(name);
        }
        else return ret;
    }
    else {
        ret.name = name.payload[1].split(" ")[0];
        if (type && type.payload != "frontierbrain" && type.payload != "towertycoon" && type.payload != "arcadestar" && type.payload != "castlevalet")
            classErrorNote = true;
    }

    if (ret.name == "Palmer" || ret.name == "Dahlia" || ret.name == "Darach") {
        ret.isBoss = true;
        streak = document.getElementById("streak").value;
        if (!streak || streak == "" || !((streak - 0) < Infinity))
        {
            streak = false;
            if (name != "Palmer")
                ret.type = "Frontier Brain";
        }
        else if (streak != 21 && streak != 49) {
            streak = false;
            document.getElementById("range-error").innerText = "Note: Frontier Brains should only appear on exactly battles 21 or 49.";
            if (name != "Palmer")
                ret.type = "Frontier Brain";
        }
        else {
            switch (ret.name) {
                case "Palmer": ret.type = "Tower Tycoon"; break;
                case "Dahlia": ret.type = "Arcade Star"; break;
                case "Darach": ret.type = "Castle Valet"; break;
                default: ret.type = "Frontier Brain"; break;
            };
            ret.name += " " + streak;
        }

        if (name.payload[1].split(" ")[0] == "Palmer") {
            if (document.getElementById("dp").checked) {
                ret.name += " 0";
                ret.type = "Tower Tycoon";
            }
            else if (document.getElementById("pthgss").checked) {
                ret.name += " 1";
                ret.type = "Tower Tycoon";
            }
            else {
                document.getElementById("hint").innerText = "Palmer always uses the first set for each Pokemon in DP, and the second set for each Pokemon in Pt/HGSS";
                if (ret.type == "") ret.type = "Frontier Brain";
            }
        }
        // This will be ignored if a range was not set, because the type would have been set to "Frontier Brain" in that case.
        // This is desirable, because Darach has 4 Empoleon sets between his silver and gold print teams, which can make this message confusing if displaying all his teams.
        else if (ret.type == "Castle Valet") {
            document.getElementById("hint").innerText = "Darach will always use only the first sets, or only the second sets for each Pokemon; if you can confirm the set of one of his Pokemon, he won't mix them for the others.";
        }

        if (classErrorNote) {
            document.getElementById("trainer-class-error").innerText = "Note: " + name.payload[1] + " is not a " + trainers[type.payload].type + ". Showing results for " + ret.type + " " + name.payload[1].split(" ")[0] + ", instead.\n";
            document.getElementById("trainer-class-error").innerText += trainers[type.payload].type + " names are:";
            for (var i = 0; i < trainers[type.payload].names.length; i++) {
                if (i != 0)
                    document.getElementById("trainer-class-error").innerText += ",";
                document.getElementById("trainer-class-error").innerText += " " + trainers[type.payload].names[i];
            }
        }
    }
    return ret;
};
