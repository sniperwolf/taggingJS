// The full build starts the editor marked with data-tagging.
jQuery(function ($) {
    const form = document.querySelector("form");
    const box = $("#cities");
    const initial = box.tagging("getTags");

    function showValues() {
        const tags = new FormData(form).getAll("cities[]");
        $("output").text("[" + tags.map(tag => JSON.stringify(tag)).join(", ") + "]");
    }

    box.find(".type-zone").attr({ id: "city", "aria-describedby": "hint" });
    box.on("add:after remove:after", showValues);
    showValues();

    $("#theme").on("change", function () {
        box.attr("data-theme", this.value);
    });

    $(form).on("submit", event => event.preventDefault()).on("reset", event => {
        event.preventDefault();
        box.tagging("reset");
        box.tagging("add", initial);
    });
});
