// taggingJS v2.2.0

// Copyright (c) 2014 Fabrizio Fallico

// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:

// The above copyright notice and this permission notice shall be included in
//  all copies or substantial portions of the Software.

// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
// THE SOFTWARE.
(function( $, window, document, undefined ) {

    var keyNames = { 8: "Backspace", 9: "Tab", 13: "Enter", 32: " ", 46: "Delete", 188: "," },
        extensions = Object.create( null );

    function keyValue( key ) {
        return ( typeof key === "number" && keyNames[ key ] ) || key;
    }

    // Decode character references in display options only. Never parse a tag as HTML.
    function label( value ) {
        return String( value == null ? "" : value ).replace( /&(?:#\d+|#x[\da-f]+|[a-z][\da-z]+);/gi, function( entity ) {
            var decoder = document.createElement( "textarea" );
            decoder.innerHTML = entity;
            return decoder.value;
        });
    }

    /**
     * taggingJS Constructor
     *
     * @param obj elem     DOM object of tag box
     * @param obj options  Custom JS options
     */
    function Tagging( elem, options ) {
        this.elem    = elem;          // The tag box
        this.$elem   = $( elem );     // jQuerify tag box
        this.options = options;       // JS custom options
        this.tags = [];               // Here we store all tags
        // Each editor can change its bindings independently.
        this.keys = {
            add: { comma: 188, enter: 13, spacebar: 32 },
            remove: { del: 46, backspace: 8 }
        };
    }

    /**
     * taggingJS Prototype
     */
    Tagging.prototype = {
        // Default options
        defaults: {
            "allowed-words": [],                            // Empty allows any tag
            "allowed-words-callback": window.alert,
            "allowed-words-text": "Tag not allowed:",
            "case-sensitive": false,                        // True to allow differences between lowercase and uppercase
            "close-char": "&times;",                        // Single Tag close char
            "close-class": "tag-i",                         // Single Tag close class
            "edit-on-delete": true,                         // True to edit tag that has just been removed from tag box
            "forbidden-chars": [ ".", "_", "?" ],           // Array of forbidden characters
            "forbidden-chars-callback": window.alert,       // Function to call when there is a forbidden chars
            "forbidden-chars-text": "Forbidden character:", // Basic text passed to forbidden-chars callback
            "forbidden-words": [],                          // Array of forbidden words
            "forbidden-words-callback": window.alert,       // Function to call when there is a forbidden words
            "forbidden-words-text": "Forbidden word:",      // Basic text passed to forbidden-words callback
            "no-backspace": false,                          // Backspace key remove last tag, true to avoid that
            "no-comma": false,                              // Comma "," key add a new tag, true to avoid that
            "no-del": false,                                // Delete key remove last tag, true to avoid that
            "no-duplicate": true,                           // No duplicate in tag box
            "no-duplicate-callback": window.alert,          // Function to call when there is a duplicate tag
            "no-duplicate-text": "Duplicate tag:",          // Basic text passed to no-duplicate callback
            "no-enter": false,                              // Enter key add a new tag, true to avoid that
            "no-spacebar": false,                           // Spacebar key add a new tag by default, true to avoid that
            "placeholder": "",                              // Hint inside the type zone
            "pre-tags-separator": ", ",                     // Separator for initial tags
            "tag-box-class": "tagging",                     // Class of the tag box
            "tag-box-editable-class": "editable",           // Class of the tag box when editable, used together with tags-limit option for css targeting
            "tag-char": "#",                                // Single Tag char
            "no-duplicate-tag-char": false,                 // True to remove a tag char typed by the user
            "tag-class": "tag",                             // Single Tag class
            "tags-input-name": "tag",                       // Name to use as name="" in single tags (by default tag[])
            "tag-on-blur": true,                            // Add the current tag if user clicks away from type-zone
            "tags-limit": 0,                                // Limit the number of tags that can be added, zero means no limit
            "trim": false,                                  // Strip outer whitespace from tag values
            "type-zone-class": "type-zone"                  // Class of the type-zone
        },

        // Use the same comparison for configured words and incoming tags.
        normalize: function( text, literal ) {
            text = String( text );
            if ( this.config.trim && !literal ) {
                text = text.trim();
            }
            return this.config[ "case-sensitive" ] ? text : text.toLowerCase();
        },

        /**
         * Add a string, an array of strings, or the current input.
         */
        add: function( text, existing ) {
            var self = this, config = self.config, $tag, l,
                prefix = config[ "tag-char" ],
                characters = config[ "forbidden-chars" ],
                forbidden = config[ "forbidden-words" ],
                allowed = config[ "allowed-words" ];

            if ( Array.isArray( text ) ) {
                return $.each( text, function( index, value ) {
                    self.add( String( value ), existing );
                });
            }

            if ( text == null || text === "" ) {
                text = self.valInput();
                self.valInput( "" );

                // Pasting and then leaving the field can skip keydown entirely.
                for ( l = 0; l < characters.length; l++ ) {
                    if ( text.indexOf( characters[ l ] ) >= 0 ) {
                        return self.rejectTag( "forbidden-chars", characters[ l ] );
                    }
                }
            }

            if ( !text || ( config[ "tags-limit" ] > 0 && self.tags.length >= config[ "tags-limit" ] ) ) {
                return false;
            }

            if ( !existing && config[ "no-duplicate-tag-char" ] && prefix ) {
                // Allow spaces on either side of the prefix without changing its case.
                if ( config.trim ) {
                    text = String( text ).trim();
                }
                if ( text.indexOf( prefix ) === 0 ) {
                    text = text.slice( prefix.length );
                }
            }

            text = self.normalize( text );
            if ( !text ) {
                return false;
            }

            for ( l = 0; l < forbidden.length; l++ ) {
                // Spaces can be significant in a forbidden substring.
                if ( text.indexOf( self.normalize( forbidden[ l ], true ) ) >= 0 ) {
                    return self.rejectTag( "forbidden-words", text );
                }
            }

            if ( allowed.length && !allowed.some(function( word ) {
                return self.normalize( word ) === text;
            }) ) {
                return self.rejectTag( "allowed-words", text );
            }

            if ( config[ "no-duplicate" ] && self.tags.some(function( tag ) {
                return tag.pure_text === text;
            }) ) {
                return self.rejectTag( "no-duplicate", text );
            }

            // Only a synchronous acceptance can create a tag or a form field.
            if ( typeof config.validate === "function" && config.validate( text, self ) !== true ) {
                return false;
            }

            // Labels and tag values are plain text, including any markup characters.
            $tag = $( "<div>" )
                .addClass( config[ "tag-class" ] )
                .append( $( "<span>" ).text( prefix ) )
                .append( document.createTextNode( " " + text ) );

            // Creating and Appending hidden input
            $( "<input>" )
                .attr( "type", "hidden" )
                // custom input name
                .attr( "name", config[ "tags-input-name" ] + "[]" )
                .val( text )
                .appendTo( $tag );

            // Retain the 1.x selector and support both keyboard activation keys.
            $( "<a>" )
                .attr( "role", "button" )
                .attr( "tabindex", "0" )
                .attr( "aria-label", "Remove " + text )
                .addClass( config[ "close-class" ] )
                .text( config[ "close-char" ] )
                .on( "keydown", function( event ) {
                    if ( event.key === "Enter" || event.key === " " || event.which === 13 || event.which === 32 ) {
                        event.preventDefault();
                        $( this ).trigger( "click" );
                    }
                })
                .on( "click", function() {
                    self.remove( $tag );
                })
                .appendTo( $tag );

            $tag.pure_text = text;

            // Adding to tags the new tag (as jQuery Object)
            self.tags.push( $tag );

            // Adding tag in the type zone
            self.$type_zone.before( $tag );

            // Hide the type zone if we already have a maximum number of tags
            if ( config[ "tags-limit" ] > 0 && self.tags.length >= config[ "tags-limit" ] ) {

                // Remove editable class for css targeting
                self.$elem.removeClass( config[ "tag-box-editable-class" ] );

                // Hide the type zone
                self.$type_zone.hide();
            }

            // Trigger after event
            self.$elem.trigger( "add:after", [ text, self ] );

            return true;
        },

        // Special keys can use KeyboardEvent.key strings or legacy numeric codes.
        addSpecialKeys: function( arr ) {
            var self = this, type = arr[ 0 ], obj = arr[ 1 ];

            if ( Array.isArray( obj ) ) {
                return $.each( obj, function( index, keys ) {
                    self.addSpecialKeys( [ type, keys ] );
                });
            }

            if ( ( type !== "add" && type !== "remove" ) || !$.isPlainObject( obj ) ) {
                return "Error -> Invalid special keys";
            }

            Object.keys( obj ).forEach(function( name ) {
                var value = obj[ name ];
                if ( ( typeof value === "number" || typeof value === "string" ) && !( name in self.keys[ type ] ) ) {
                    self.keys[ type ][ name ] = value;
                }
            });

            return self.keys[ type ];
        },

        /**
         * Opposite of init, remove type_zone, all tags and other things.
         *
         * @return boolean
         */
        destroy: function() {
            this.$elem.off( "click.tagging", this.focusOnClick );
            this.$type_zone.triggerHandler( "tagging:destroy" );
            this.$type_zone.remove();
            this.tags.forEach(function( tag ) {
                tag.remove();
            });
            this.tags = [];
            this.$elem.removeData( "tag-box" );

            // Exit with success
            return true;
        },

        /**
         * Empty tag box's type_zone
         *
         * @return $_obj       The type_zone itself
         */
        emptyInput: function() {
            this.focusInput();
            return this.valInput( "" );
        },

        /**
         * Trigger focus on tag box's input
         *
         * @return $_obj The tag box's input
         */
        focusInput: function() {
            // console.log( 'focusInput' );

            return this.$type_zone.trigger( "focus" );
        },

        /**
         * Get Data attributes custom options
         *
         * @return object  Tag-box data attributes options
         */
        getDataOptions: function() {

            var key, data_option, data_options;

            // Here we store all data_options
            data_options = {};

            // For each option
            for ( key in this.defaults ) {

                // Getting value
                data_option = this.$elem.data( key );

                // Checking if it is not undefined
                if ( data_option !== undefined ) {

                    // Saving in data_options object
                    data_options[ key ] = data_option;

                }
            }

            return data_options;
        },

        /**
         * Return all special keys inside an object (without distinction)
         *
         * @return obj
         */
        getSpecialKeys: function() {
            return $.extend( {}, this.keys.add, this.keys.remove );
        },

        /**
         * Return all special keys inside an object (with distinction)
         *
         * @return obj
         */
        getSpecialKeysD: function() {
            return this.keys;
        },

        /**
         * Return all tags as string
         *
         * @return array   All tags as member of strings.
         */
        getTags: function() {
            return this.tags.map(function( tag ) {
                return tag.pure_text;
            });
        },

        /**
         * Return all tags as object
         *
         * @return array   All tags as member of objects.
         */
        getTagsObj: function() {
            // console.log( 'getTagsObj' );

            return this.tags;
        },

        /**
         * Init method to bootstrap all things
         *
         * @return $_obj   The jQuerify tag box
         */
        init: function() {
            var name, self = this, config, init_text;

            // Data attributes take precedence over JavaScript options.
            config = self.config = $.extend( {}, self.defaults, self.options, self.getDataOptions() );
            config[ "tag-char" ] = label( config[ "tag-char" ] );
            config[ "close-char" ] = label( config[ "close-char" ] );
            [ "forbidden-chars", "forbidden-words", "allowed-words" ].forEach(function( option ) {
                config[ option ] = config[ option ] || [];
            });

            // Pre-existent text
            init_text = self.$elem.text();

            // Empty the original div
            self.$elem.empty();

            // Create the type zone
            self.$type_zone = $( "<input>" )
                             .addClass( config[ "type-zone-class" ] )
                             .attr( "contenteditable", "true" )
                             .attr( "placeholder", config.placeholder );

            // Adding tagging and editable class and appending the type zone
            self.$elem
                .addClass( config[ "tag-box-class" ] )
                .addClass( config[ "tag-box-editable-class" ] )
                .append( self.$type_zone );

            // Extensions can handle a selection before the usual separator keys.
            for ( name in extensions ) {
                if ( config[ name ] ) {
                    extensions[ name ]( self, config[ name ] );
                }
            }

            self.$type_zone.on( "keydown", function( event ) {
                self.keydown( event );
            });

            if ( config[ "tag-on-blur" ] ) {
                self.$type_zone.on( "focusout", function() {
                    if ( self.valInput() ) {
                        self.add();
                    }
                });
            }

            self.focusOnClick = function() {
                self.focusInput();
            };
            self.$elem.on( "click.tagging", self.focusOnClick );

            // Refresh tag box using refresh public method with a text
            self.refresh( init_text );

            // We don't break the chain, right?
            return self;
        },

        keydown: function( event ) {
            var name, key,
                original = event.originalEvent || event,
                input = this.valInput(),
                code = event.which || event.keyCode,
                pressed = event.key || original.key || keyNames[ code ],
                forbidden = this.config[ "forbidden-chars" ],
                keys = input ? this.keys.add : this.getSpecialKeys();

            if ( event.isComposing || original.isComposing || code === 229 ) {
                return;
            }

            // A configured delimiter takes precedence over a forbidden character.
            for ( name in keys ) {
                // Keep numeric public key maps, but honor the active keyboard layout.
                key = keyValue( keys[ name ] );
                if ( key !== ( typeof key === "number" ? code : pressed ) ) {
                    continue;
                }
                if ( !input && name in this.keys.add ) {
                    if ( pressed !== "Tab" ) {
                        event.preventDefault();
                    }
                    return;
                }
                if ( !this.config[ "no-" + name ] ) {
                    event.preventDefault();
                    if ( input ) {
                        this.add();
                    } else {
                        this.remove();
                    }
                    return;
                }
            }

            if ( forbidden.indexOf( pressed ) >= 0 ) {
                event.preventDefault();
                this.rejectTag( "forbidden-chars", pressed );
            }
        },

        // Re-add existing tags without splitting tag values containing the separator.
        refresh: function( text ) {
            var tags = text ? text.split( this.config[ "pre-tags-separator" ] ) : this.getTags();
            this.reset();
            this.add( tags, !text );
            return true;
        },

        /**
         * Remove the last tag, all tags with matching text, or a specific element.
         */
        remove: function( target, byName ) {
            var self = this, $tag, text, index, matches;

            if ( Array.isArray( target ) ) {
                return $.each( target.slice(), function( i, tag ) {
                    self.remove( tag );
                });
            }

            // The string API removes all matches without turning them into a new draft.
            if ( typeof target === "string" ) {
                text = self.normalize( target );
                matches = self.tags.filter(function( tag ) {
                    return tag.pure_text === text;
                });
                if ( !matches.length ) {
                    return "Error -> Tag not found";
                }
                return $( matches.map(function( tag ) {
                    self.remove( tag, true );
                    return tag[ 0 ];
                }) );
            }

            if ( target == null ) {
                index = self.tags.length - 1;
            } else {
                for ( index = 0; index < self.tags.length; index++ ) {
                    if ( self.tags[ index ][ 0 ] === target[ 0 ] ) {
                        break;
                    }
                }
            }

            if ( !self.tags[ index ] ) {
                return "Error -> Tag not found";
            }

            $tag = self.tags.splice( index, 1 )[ 0 ];
            text = $tag.pure_text;
            $tag.remove();

            if ( !byName && self.config[ "edit-on-delete" ] ) {
                self.valInput( text );
            }

            // Show the type zone if we no longer have a maximum number of tags
            if ( self.config[ "tags-limit" ] > 0 && self.tags.length < self.config[ "tags-limit" ] ) {

                // Add editable class for css targeting
                self.$elem.addClass( self.config[ "tag-box-editable-class" ] );

                // Show the type zone
                self.$type_zone.show();
            }

            // Trigger after event
            self.$elem.trigger( "remove:after", [ text, self ] );

            return $tag;

        },

        /**
         * Alias of reset
         *
         * @return array  Empty tag list
         */
        removeAll: function() {
            // console.log( 'removeAll' );

            return this.reset();
        },

        removeSpecialKeys: function( arr ) {
            var self = this, type = arr[ 0 ], key = arr[ 1 ];

            if ( Array.isArray( key ) ) {
                return $.each( key, function( i, value ) {
                    self.removeSpecialKeys( [ type, value ] );
                });
            }

            if ( type !== "add" && type !== "remove" ) {
                return "Error -> Invalid special keys";
            }

            Object.keys( self.keys[ type ] ).forEach(function( name ) {
                var value = self.keys[ type ][ name ];
                if ( keyValue( value ) === keyValue( key ) ) {
                    delete self.keys[ type ][ name ];
                }
            });

            return self.keys[ type ];
        },

        /**
         * Remove all tags from tag box's type_zone
         *
         * @return array  Empty tag list
         */
        reset: function() {
            // console.log( 'reset' );

            while ( this.tags.length ) {
                this.remove();
            }

            this.valInput( "" );

            return this.tags;

        },

        rejectTag: function( rule, text ) {
            return this.throwError( this.config[ rule + "-callback" ], this.config[ rule + "-text" ], text );
        },

        /**
         * Raise a callback with some text
         *
         * @param  function callback_f Callback function
         * @param  string   callback_t Basic text
         * @param  string   tag_text   Tag text
         * @return function
         */
        throwError: function( callback_f, callback_t, tag_text ) {
            if ( typeof callback_f !== "function" ) {
                return false;
            }
            return callback_f( [ callback_t + " '" + tag_text + "'." ] );
        },

        /**
         * Get or Set the tag box type_zone's value
         *
         * @param  string        text String to put as tag box type_zone's value
         * @return string|$_obj       The value of tag box's type_zone or the type_zone itself
         */
        valInput: function( text ) {
            // console.log( 'valInput' );

            if ( text == null ) {
                return this.$type_zone.val();
            }

            if ( this.onDraftChange ) {
                this.onDraftChange();
            }
            return this.$type_zone.val( text );

        }

    };

    /**
     * Registering taggingJS
     *
     * @param  obj|string arg1 Object with custom options or string with a method
     * @param  string     arg2 Argument to pass to the method
     * @return $_Obj           All tag-box or result from "arg2" public method.
     */
    $.fn.tagging = function( arg1, arg2 ) {
        var results = [];

        this.each(function() {
            var $this, tagging, val;

            $this   = $( this );
            tagging = $this.data( "tag-box" );

            // Initialize a new tags input
            if ( ! tagging ) {

                tagging = new Tagging( this, arg1 );

                $this.data( "tag-box", tagging );

                tagging.init();

                results.push( tagging.$elem );

            } else if ( typeof arg1 !== "string" || arg1 === "init" ) {

                results.push( tagging.$elem );

            } else {

                // Invoke function on existing tags input
                val = tagging[ arg1 ]( arg2 );

                if ( val != null ) {
                    results.push( val );
                }
            }
        });

        if ( typeof arg1 === "string" ) {
            // Return the results from the invoked function calls
            return ( results.length > 1 ) ? results : results[ 0 ];
        }

        return results;
    };

    // Register before initialization. Each extension is off unless explicitly enabled.
    $.fn.tagging.use = function( name, install ) {
        if ( name in Tagging.prototype.defaults ) {
            return;
        }
        Tagging.prototype.defaults[ name ] = false;
        extensions[ name ] = install;
    };

})( window.jQuery, window, document );
