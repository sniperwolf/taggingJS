// taggingJS clipboard | (c) Fabrizio Fallico | MIT
jQuery.fn.tagging.use( "clipboard", function( editor, option ) {
    var field = editor.$type_zone,
        separator = typeof option.separator === "string" && option.separator,
        selected, description;

    if ( option !== true && !separator ) {
        return;
    }

    function clear() {
        if ( selected ) {
            selected = false;
            editor.$elem.removeClass( "tagging-selected" );
            field.attr( "aria-description", description == null ? null : description );
        }
    }

    // Keep the draft and the form untouched while selecting tags for copy.
    field.on( "blur input mousedown paste tagging:destroy", clear ).on( "keydown", function( event ) {
        var key = event.key, shortcut = event.ctrlKey || event.metaKey;
        if ( shortcut && /^(Control|Meta|c)$/i.test( key ) ) {
            return;
        }
        clear();
        if ( shortcut && !event.altKey && !event.shiftKey && /^a$/i.test( key ) &&
            !this.value && editor.tags.length && !( event.originalEvent || event ).isComposing ) {
            event.preventDefault();
            event.stopImmediatePropagation();
            selected = true;
            description = field.attr( "aria-description" );
            editor.$elem.addClass( "tagging-selected" );
            field.attr( "aria-description", "Selected tags: " + editor.getTags().join( separator || ", " ) );
        }
    }).on( "copy", function( event ) {
        var data = ( event.originalEvent || event ).clipboardData;
        if ( selected && !this.value && data && editor.tags.length ) {
            data.setData( "text/plain", editor.getTags().join( separator || ", " ) );
            event.preventDefault();
        }
    }).on( "paste", function( event ) {
        var data = ( event.originalEvent || event ).clipboardData,
            limit = editor.config[ "tags-limit" ], values;
        if ( this.value || !data ) {
            return;
        }

        values = data.getData( "text/plain" ).split( separator || "," ).join( "\n" )
            .split( /[\r\n]/ ).map(function( value ) {
                return value.trim();
            }).filter( Boolean );
        if ( values.length < 2 ) {
            return;
        }

        event.preventDefault();
        values.some(function( value ) {
            // Use the typed-input path, including forbidden character checks.
            editor.valInput( value );
            editor.add();
            return limit > 0 && editor.tags.length >= limit;
        });
    });
});
