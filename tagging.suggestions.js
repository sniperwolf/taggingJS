// taggingJS suggestions | (c) Fabrizio Fallico | MIT
(function( $ ) {
    var count = 0;

    $.fn.tagging.use( "suggestions", function( editor, source ) {
        var items = Array.isArray( source ) ? source : source.items;
        if ( !Array.isArray( items ) && !source.url ) {
            return;
        }

        var field = editor.$type_zone,
            box = editor.$elem,
            id = "tagging-options-" + ++count,
            list = $( "<div>" ).attr({ id: id, role: "listbox", "aria-label": "Suggestions" })
                .addClass( "tagging-suggestions" ).hide().appendTo( box ),
            // The live region must stay accessible after the list is hidden.
            status = $( "<span>" ).attr( "role", "status" )
                .css({ position: "fixed", clipPath: "inset(50%)" }).appendTo( box ),
            minimum = box.data( "suggestions-min-length" ) || source.minLength ||
                editor.config[ "suggestions-min-length" ] || 1,
            active = -1, timer, request;

        function close() {
            clearTimeout( timer );
            status.empty();
            if ( request ) {
                request.abort();
                request = null;
            }
            if ( list[ 0 ].firstChild ) {
                active = -1;
                list.empty().hide();
                field.attr( "aria-expanded", "false" ).removeAttr( "aria-activedescendant" );
            }
        }

        function choose( option ) {
            editor.valInput( option.textContent );
            editor.add();
        }

        function show( values, query ) {
            if ( !Array.isArray( values ) || field.val() !== query ) {
                return;
            }
            var tags = editor.getTags(), term = query.toLowerCase(), index = 0;
            values.some(function( value ) {
                if ( typeof value !== "string" || !value ||
                    ( items && value.toLowerCase().indexOf( term ) < 0 ) ||
                    ( editor.config[ "no-duplicate" ] && tags.indexOf( editor.normalize( value ) ) >= 0 ) ) {
                    return false;
                }
                $( "<div>" ).attr({ id: id + "-" + index, role: "option", "aria-selected": "false" })
                    .text( value ).appendTo( list );
                return ++index === 6;
            });
            if ( index ) {
                list.show();
                field.attr( "aria-expanded", "true" );
            }
        }

        function search() {
            var query = field.val();
            close();
            if ( query.length < minimum ) {
                return;
            }
            if ( items ) {
                show( items, query );
            } else {
                timer = setTimeout(async function() {
                    try {
                        var current = request = new AbortController();
                        var url = new URL( source.url, document.baseURI );
                        url.searchParams.set( "q", query );
                        var response = await fetch( url, { signal: current.signal } );
                        var values = response.ok && await response.json();
                        if ( current === request ) {
                            show( values, query );
                        }
                    } catch ( error ) {
                        // An unavailable endpoint or cancelled request leaves normal typing intact.
                    }
                }, source.debounce == null ? 200 : source.debounce );
            }
        }

        // A programmatic change (including reset) invalidates the displayed choices too.
        editor.onDraftChange = close;
        box.on( "add:after remove:after", close );
        field.attr({ role: "combobox", "aria-controls": id, "aria-autocomplete": "list",
            "aria-expanded": "false", autocomplete: "off" })
            .on( "blur compositionstart", close )
            .on( "focus compositionend input", function( event ) {
                if ( !( event.originalEvent || event ).isComposing ) {
                    search();
                }
            })
            .on( "tagging:destroy", function() {
                close();
                list.add( status ).remove();
                box.off( "add:after remove:after", close );
            })
            .on( "keydown", function( event ) {
                var key = event.key, options = list.children(), n = options.length;
                if ( ( event.originalEvent || event ).isComposing || event.keyCode === 229 ) {
                    return;
                }
                if ( key === "Escape" ) {
                    close();
                    if ( !n ) {
                        return;
                    }
                    status.text( "Suggestions closed" );
                } else if ( !n ) {
                    return;
                } else if ( key === "ArrowDown" || key === "ArrowUp" ) {
                    active = key === "ArrowDown" ? ( active + 1 ) % n : ( active <= 0 ? n : active ) - 1;
                    options.attr( "aria-selected", "false" ).eq( active ).attr( "aria-selected", "true" );
                    field.attr( "aria-activedescendant", options[ active ].id );
                } else if ( key === "Enter" && active >= 0 ) {
                    choose( options[ active ] );
                } else {
                    return;
                }
                event.preventDefault();
                event.stopImmediatePropagation();
            });

        // Keep focus on the input so the blur handler cannot commit a partial word.
        list.on( "mousedown", function( event ) {
            event.preventDefault();
        }).on( "click", "[role=option]", function() {
            choose( this );
        });
    });
})( jQuery );
