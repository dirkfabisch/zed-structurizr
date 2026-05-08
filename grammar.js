/**
 * @file Parser for the Structurizr DSL used to support C4 architecture models.
 * @author Jostein Kjønigsen <jostein@kjonigsen.net>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

// creates a case-insensitive match for the keyword.
// structurizr is case-insensitive!
// https://docs.structurizr.com/dsl/basics#dsl-rules
function keyword(value) {
  const rx = new RegExp(
    value
      .split("")
      .map((char) => {
        if (/[a-zA-Z]/.test(char)) {
          return `[${char.toLowerCase()}${char.toUpperCase()}]`;
        }
        return char;
      })
      .join("")
  );
  return alias(token(prec(1, rx)), value);
}

function optionalSeq(first, ...rest) {
  if (rest.length === 0) {
    return optional(first);
  } else {
    return optional(seq(first, optionalSeq(...rest)));
  }
}

function quoted(expr) {
  return seq("\"", expr, "\"");
}

module.exports = grammar({
  name: "structurizr",

  supertypes: $ => [
    $.workspace_item_statement,
    $.relation_identifier,
    $.configuration_item_statement,
    $.views_item_statement,
    $.view_property_statement,
    $.dynamic_view_property_statement,
    $.image_view_property,
    $.style_item_statement,
  ],

  // language reference here:
  // https://docs.structurizr.com/dsl/language#language-reference
  rules: {

    dsl: $ => repeat1(choice(
      $.workspace_declaration,
      $.comment,
    )),

    workspace_declaration: $ => seq(
      keyword("workspace"),
      choice(
        seq(
          keyword("extends"),
          field("base", choice($.url_value, $.path_value)),
        ),
        seq(
          field("name", $.string),
          optional(field("description", $.string)),
        ),
      ),
      "{",
      repeat($.workspace_item_statement),
      "}",
    ),

    number: _ => token(/[0-9]+/),
    string: _ => token(quoted(/[^"$\\]+/)),
    class_value: _ => token(
      /[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)+/
    ),
    path_value: _ => token(choice(
      /[^(\s\")]+/, // anything not space or newline
      quoted(/[^"]+/), // string
    )),
    url_value: _ => token(prec(1,
      seq("\"", /https?:\/\/[^"$\\]+/, "\""),
    )),

    _simple_identifier: _ => token(/[a-zA-Z_*][a-zA-Z0-9_]*/),
    dotted_identifier: $ => seq(
      field("parent", $.identifier),
      ".",
      field("child", $.identifier),
    ),
    identifier: $ => $._simple_identifier,

    wildcard_identifier: () => "*",

    relation_identifier: $ => choice(
      $.identifier,
      $.dotted_identifier
    ),
    _newline: _ => /\n/,
    color: _ => choice(
      /#[0-9a-zA-Z]{3}/,
      /#[0-9a-zA-Z]{6}/,
    ),

    comment: _ => token(choice(
      seq("#", /(\\(.|\r?\n)|[^\\\n])*/),
      seq("//", /(\\(.|\r?\n)|[^\\\n])*/),
      seq(
        "/*",
        /[^*]*\*+([^/*][^*]*\*+)*/,
        "/",
      ),
    )),

    workspace_item_statement: $ => choice(
      $.identifiers_statement,
      $.implied_relationships_statement,
      $.name_statement,
      $.description_statement,
      $.docs_statement,
      $.adrs_statement,
      $.include_file_statement,
      $.properties_declaration,
      $.model_declaration,
      $.configuration_declaration,
      $.views_declaration,
      $.comment,
    ),

    // https://docs.structurizr.com/dsl/language#identifiers
    identifiers_statement: $ => seq(
      keyword("!identifiers"),
      field("value", $.identifiers_value),
      $._newline,
    ),

    identifiers_value: _ => choice(
      "hierarchical",
      "flat",
    ),

    name_statement: $ => seq(
      keyword("name"),
      $.string,
      $._newline,
    ),

    description_statement: $ => seq(
      keyword("description"),
      $.string,
      optional($.comment),
      $._newline,
    ),

    // https://docs.structurizr.com/dsl/language#docs
    docs_statement: $ => seq(
      keyword("!docs"),
      field("value", $.path_value),
      optional(field("classname", $.class_value)),
      $._newline,
    ),

    // https://docs.structurizr.com/dsl/language#adrs
    adrs_statement: $ => seq(
      keyword("!adrs"),
      field("value", $.path_value),
      optional(field("classname", $.class_value)),
      $._newline,
    ),

    // https://docs.structurizr.com/dsl/language#impliedrelationships
    implied_relationships_statement: $ => seq(
      keyword("!impliedRelationships"),
      field("value", $.boolean_value),
      $._newline,
    ),

    boolean_value: _ => choice(
      keyword("true"),
      keyword("false"),
    ),

    // https://docs.structurizr.com/dsl/language#include
    include_file_statement: $ => seq(
      keyword("!include"),
      field("value", choice($.url_value, $.path_value)),
      $._newline,
    ),

    model_declaration: $ => seq(
      keyword("model"),
      $._model_children,
    ),

    _model_children: $ => seq(
      "{",
      repeat($._model_item_statement),
      "}",
    ),

    _model_item_statement: $ => choice(
      $.group_declaration,
      $.variable_declaration,
      $.deployment_environment_declaration,
      $.element_override_declaration,
      $.elements_override_declaration,
      $.relationship_override_declaration,
      $.relationships_override_declaration,
      $.relation_statement,
      $.shorthand_relation_statement,
      $.remove_relation_statement,
      $.tag_declaration,
      $.tags_declaration,
      $.url_declaration,
      $.include_file_statement,
      $.properties_declaration,
      $.comment,
      $.docs_statement,
      $.adrs_statement,
    ),

    variable_declaration: $ => prec(-1, seq(
      field("name", $.identifier),
      "=",
      field("value", $._item_declaration),
    )),
    relation_statement: $ => seq(
      field("source", $.relation_identifier),
      "->",
      field("target", $.relation_identifier),
      optionalSeq(
        field("relation", $.string),
        field("technology", $.string),
        field("tags", $.string),
      ),
      optional($._relation_body),
    ),

    _relation_body: $ => seq(
      "{",
      repeat(choice(
        $.tag_declaration,
        $.tags_declaration,
        $.url_declaration,
        $.properties_declaration,
        $.comment,
      )),
      "}",
    ),

    shorthand_relation_statement: $ => seq(
      "->",
      field("target", $.relation_identifier),
      optionalSeq(
        field("relation", $.string),
        field("technology", $.string),
        field("tags", $.string),
      ),
      optional($._relation_body),
    ),

    remove_relation_statement: $ => seq(
      "-/>",
      field("target", $.relation_identifier),
    ),

    // https://docs.structurizr.com/dsl/language#dynamic-view
    dynamic_relation_statement: $ => seq(
      optional(field("order", $.relation_order)),
      field("source", $.relation_identifier),
      "->",
      field("target", $.relation_identifier),
      optionalSeq(
        field("relation", $.string),
        field("technology", $.string),
        field("tags", $.string),
      ),
    ),

    relation_order: _ => token(/[0-9]+(\.[0-9]+)?:/),

    // https://docs.structurizr.com/dsl/language#element-1
    element_override_declaration: $ => seq(
      keyword("!element"),
      field("identifier", $.relation_identifier),
      "{",
      repeat($._model_item_statement),
      "}",
    ),

    // https://docs.structurizr.com/dsl/language#elements
    elements_override_declaration: $ => seq(
      keyword("!elements"),
      field("expression", $.string),
      "{",
      repeat($._model_item_statement),
      "}",
    ),

    // https://docs.structurizr.com/dsl/language#relationship-1
    relationship_override_declaration: $ => seq(
      keyword("!relationship"),
      field("identifier", $.identifier),
      "{",
      repeat(choice(
        $.tag_declaration,
        $.tags_declaration,
        $.url_declaration,
        $.properties_declaration,
        $.description_statement,
        $.comment,
      )),
      "}",
    ),

    // https://docs.structurizr.com/dsl/language#relationships
    relationships_override_declaration: $ => seq(
      keyword("!relationships"),
      field("expression", $.string),
      "{",
      repeat(choice(
        $.tag_declaration,
        $.tags_declaration,
        $.url_declaration,
        $.properties_declaration,
        $.description_statement,
        $.comment,
      )),
      "}",
    ),

    _item_declaration: $ => choice(
      $.person_declaration,
      $.software_system_declaration,
      $.container_declaration,
      $.component_declaration,
      $.deployment_environment_declaration,
      $.deployment_node_declaration,
      $.infrastructure_node_declaration,
      $.software_system_instance_declaration,
      $.container_instance_declaration,
      $.element_override_declaration,
    ),

    software_system_declaration: $ => seq(
      keyword("softwaresystem"),
      field("name", $.string),
      optionalSeq(
        field("description", $.string),
        field("tags", repeat($.string)),
      ),
      optional($._model_children),
    ),

    container_declaration: $ => seq(
      keyword("container"),
      field("name", $.string),
      optionalSeq(
        field("description", $.string),
        field("technology", $.string),
        field("tags", repeat($.string)),
      ),
      optional($._model_children),
    ),

    component_declaration: $ => seq(
      keyword("component"),
      field("name", $.string),
      optionalSeq(
        field("description", $.string),
        field("technology", $.string),
        field("tags", repeat($.string)),
      ),
      optional($._model_children),
    ),

    _optional_children: $ => optional(seq(
      "{",
      repeat($._model_item_statement),
      "}",
    )),

    group_declaration: $ => prec(1, seq(
      keyword("group"),
      field("name", $.string),
      optional($._model_children),
    )),

    person_declaration: $ => seq(
      keyword("person"),
      field("name", $.string),
      optionalSeq(
        field("description", $.string),
        field("tags", repeat($.string)),
      ),
      optional($._model_children),
    ),

    tag_declaration: $ => seq(
      "tag",
      "=",
      $.string,
      $._newline,
    ),

    tags_declaration: $ => seq(
      "tags",
      repeat1($.string),
      $._newline,
    ),

    url_declaration: $ => seq(
      "url",
      $.url_value,
      $._newline,
    ),

    configuration_declaration: $ => seq(
      keyword("configuration"),
      "{",
      repeat($.configuration_item_statement),
      "}",
    ),

    configuration_item_statement: $ => choice(
      $.scope_declaration,
      $.visibility_statement,
      $.users_declaration,
      $.comment,
    ),

    scope_declaration: $ => seq(
      keyword("scope"),
      field("value", $._simple_identifier),
    ),

    // https://docs.structurizr.com/dsl/language#visibility
    visibility_statement: $ => seq(
      keyword("visibility"),
      field("value", $.visibility_value),
      $._newline,
    ),

    visibility_value: _ => choice(
      keyword("public"),
      keyword("private"),
    ),

    // https://docs.structurizr.com/dsl/language#users
    users_declaration: $ => seq(
      keyword("users"),
      "{",
      repeat($.user_statement),
      "}",
    ),

    user_statement: $ => seq(
      field("username", $.identifier),
      field("role", $.user_role),
      $._newline,
    ),

    user_role: _ => choice(
      keyword("read"),
      keyword("write"),
    ),

    views_declaration: $ => seq(
      keyword("views"),
      "{",
      repeat($.views_item_statement),
      "}"
    ),

    views_item_statement: $ => choice(
      $.system_landscape_view_declaration,
      $.system_context_view_declaration,
      $.container_view_declaration,
      $.component_view_declaration,
      $.dynamic_view_declaration,
      $.filtered_view_declaration,
      $.deployment_view_declaration,
      $.custom_view_declaration,
      $.image_view_declaration,
      $.include_file_statement,
      $.styles_declaration,
      $.terminology_declaration,
      $.theme_statement,
      $.themes_statement,
      $.comment,
    ),

    system_landscape_view_declaration: $ => seq(
      keyword("systemlandscape"),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.view_property_statement),
      "}",
    ),

    system_context_view_declaration: $ => seq(
      keyword("systemcontext"),
      field("context", $.identifier),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.view_property_statement),
      "}",
    ),

    view_property_statement: $ => choice(
      $.include_statement,
      $.exclude_statement,
      $.animation_declaration,
      $.autolayout_statement,
      $.default_statement,
      $.description_statement,
      $.title_statement,
      $.properties_declaration,
      $.comment,
    ),

    include_statement: $ => seq(
      keyword("include"),
      repeat1(choice(
        $.identifier,
        $.dotted_identifier,
        $.wildcard_identifier,
      )),
      optional($.comment),
      $._newline,
    ),

    exclude_statement: $ => seq(
      keyword("exclude"),
      repeat1(choice(
        $.identifier,
        $.dotted_identifier,
      )),
      optional($.comment),
      $._newline,
    ),

    autolayout_statement: $ => seq(
      keyword("autolayout"),
      field("value", $.autolayout_value),
      optional(seq(
        field("rankSeparation", $.number),
        optional(field("nodeSeparation", $.number)),
      )),
      optional($.comment),
      $._newline,
    ),

    autolayout_value: _ => choice(
      keyword("lr"),
      keyword("rl"),
      keyword("tb"),
      keyword("bt"),
    ),

    // https://docs.structurizr.com/dsl/language#animation
    animation_declaration: $ => seq(
      keyword("animation"),
      "{",
      repeat1($.animation_step),
      "}",
    ),

    animation_step: $ => seq(
      repeat1(choice(
        $.dotted_identifier,
        $.identifier,
      )),
      $._newline,
    ),

    default_statement: $ => seq(
      keyword("default"),
      optional($.comment),
      $._newline,
    ),

    title_statement: $ => seq(
      keyword("title"),
      $.string,
      $._newline,
    ),

    properties_declaration: $ => seq(
      keyword("properties"),
      "{",
      repeat($.property_statement),
      "}",
    ),

    property_key: _ => token(/[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)*/),

    property_statement: $ => seq(
      field("key", $.property_key),
      field("value", choice($.string, $.identifier, $.number)),
      $._newline,
    ),

    container_view_declaration: $ => seq(
      keyword("container"),
      field("context", $.identifier),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.view_property_statement),
      "}",
    ),

    component_view_declaration: $ => seq(
      keyword("component"),
      field("context", $.identifier),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.view_property_statement),
      "}",
    ),

    dynamic_view_declaration: $ => seq(
      keyword("dynamic"),
      field("scope", choice(
        $.identifier,
        $.wildcard_identifier,
      )),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.dynamic_view_property_statement),
      "}",
    ),

    dynamic_view_property_statement: $ => choice(
      $.view_property_statement,
      $.dynamic_relation_statement,
    ),

    // https://docs.structurizr.com/dsl/language#filtered-view
    filtered_view_declaration: $ => seq(
      keyword("filtered"),
      field("base", $.string),
      field("mode", $.filtered_view_mode),
      field("tags", $.string),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
    ),

    filtered_view_mode: _ => choice(
      keyword("include"),
      keyword("exclude"),
    ),

    // https://docs.structurizr.com/dsl/language#deployment-view
    deployment_view_declaration: $ => seq(
      keyword("deployment"),
      field("scope", choice($.identifier, $.wildcard_identifier)),
      field("environment", $.string),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.view_property_statement),
      "}",
    ),

    // https://docs.structurizr.com/dsl/language#custom-view
    custom_view_declaration: $ => seq(
      keyword("custom"),
      optionalSeq(
        field("key", $.string),
        field("title", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.view_property_statement),
      "}",
    ),

    // https://docs.structurizr.com/dsl/language#image-view
    image_view_declaration: $ => seq(
      keyword("image"),
      field("scope", choice($.identifier, $.wildcard_identifier)),
      optionalSeq(
        field("key", $.string),
        field("description", $.string),
      ),
      "{",
      repeat($.image_view_property),
      "}",
    ),

    image_view_property: $ => choice(
      $.plantuml_statement,
      $.mermaid_statement,
      $.kroki_statement,
      $.image_statement,
      $.title_statement,
      $.description_statement,
      $.properties_declaration,
      $.comment,
    ),

    plantuml_statement: $ => seq(
      keyword("plantuml"),
      field("value", $.path_value),
      $._newline,
    ),

    mermaid_statement: $ => seq(
      keyword("mermaid"),
      field("value", $.path_value),
      $._newline,
    ),

    kroki_statement: $ => seq(
      keyword("kroki"),
      field("format", $.identifier),
      field("value", $.path_value),
      $._newline,
    ),

    image_statement: $ => seq(
      keyword("image"),
      field("value", $.path_value),
      $._newline,
    ),

    // https://docs.structurizr.com/dsl/language#deploymentenvironment
    deployment_environment_declaration: $ => seq(
      keyword("deploymentEnvironment"),
      field("name", $.string),
      optional(seq(
        "{",
        repeat($._deployment_environment_item),
        "}",
      )),
    ),

    _deployment_environment_item: $ => choice(
      $.variable_declaration,
      $.deployment_node_declaration,
      $.deployment_group_declaration,
      $.relation_statement,
      $.tag_declaration,
      $.tags_declaration,
      $.url_declaration,
      $.properties_declaration,
      $.include_file_statement,
      $.comment,
    ),

    // https://docs.structurizr.com/dsl/language#deploymentnode
    deployment_node_declaration: $ => seq(
      keyword("deploymentNode"),
      field("name", $.string),
      optionalSeq(
        field("description", $.string),
        field("technology", $.string),
        field("tags", $.string),
        field("instances", choice($.number, $.string)),
      ),
      optional(seq(
        "{",
        repeat($._deployment_node_item),
        "}",
      )),
    ),

    _deployment_node_item: $ => choice(
      $.variable_declaration,
      $.deployment_node_declaration,
      $.infrastructure_node_declaration,
      $.software_system_instance_declaration,
      $.container_instance_declaration,
      $.deployment_group_declaration,
      $.health_check_declaration,
      $.relation_statement,
      $.tag_declaration,
      $.tags_declaration,
      $.url_declaration,
      $.properties_declaration,
      $.include_file_statement,
      $.comment,
    ),

    // https://docs.structurizr.com/dsl/language#infrastructurenode
    infrastructure_node_declaration: $ => seq(
      keyword("infrastructureNode"),
      field("name", $.string),
      optionalSeq(
        field("description", $.string),
        field("technology", $.string),
        field("tags", $.string),
      ),
      optional(seq(
        "{",
        repeat(choice(
          $.tag_declaration,
          $.tags_declaration,
          $.url_declaration,
          $.health_check_declaration,
          $.properties_declaration,
          $.comment,
        )),
        "}",
      )),
    ),

    // https://docs.structurizr.com/dsl/language#softwaresysteminstance
    software_system_instance_declaration: $ => seq(
      keyword("softwareSystemInstance"),
      field("identifier", $.identifier),
      optionalSeq(
        field("deploymentGroups", $.string),
        field("tags", $.string),
      ),
      optional(seq(
        "{",
        repeat(choice(
          $.health_check_declaration,
          $.tag_declaration,
          $.tags_declaration,
          $.url_declaration,
          $.properties_declaration,
          $.comment,
        )),
        "}",
      )),
    ),

    // https://docs.structurizr.com/dsl/language#containerinstance
    container_instance_declaration: $ => seq(
      keyword("containerInstance"),
      field("identifier", $.identifier),
      optionalSeq(
        field("deploymentGroups", $.string),
        field("tags", $.string),
      ),
      optional(seq(
        "{",
        repeat(choice(
          $.health_check_declaration,
          $.tag_declaration,
          $.tags_declaration,
          $.url_declaration,
          $.properties_declaration,
          $.comment,
        )),
        "}",
      )),
    ),

    // https://docs.structurizr.com/dsl/language#deploymentgroup
    deployment_group_declaration: $ => seq(
      keyword("deploymentGroup"),
      field("name", $.string),
    ),

    // https://docs.structurizr.com/dsl/language#healthcheck
    health_check_declaration: $ => seq(
      keyword("healthCheck"),
      field("name", $.string),
      field("url", $.url_value),
      optionalSeq(
        field("interval", $.number),
        field("timeout", $.number),
      ),
    ),

    // https://docs.structurizr.com/dsl/language#terminology
    terminology_declaration: $ => seq(
      keyword("terminology"),
      "{",
      repeat($.terminology_statement),
      "}",
    ),

    terminology_statement: $ => seq(
      field("key", $.identifier),
      field("value", $.string),
      $._newline,
    ),

    // https://docs.structurizr.com/dsl/language#styles
    styles_declaration: $ => seq(
      keyword("styles"),
      "{",
      repeat($.style_item_statement),
      "}",
    ),

    theme_statement: $ => seq(
      keyword("theme"),
      $.theme_value,
      $._newline,
    ),

    themes_statement: $ => seq(
      keyword("themes"),
      repeat($.theme_value),
      $._newline,
    ),

    theme_value: $ => choice(
      "default",
      $.string,
      $.path_value,
    ),

    // language reference and known elements:
    // https://docs.structurizr.com/dsl/language#element-style
    style_item_statement: $ => choice(
      $.element_declaration,
      $.relationship_declaration,
      $.light_declaration,
      $.dark_declaration,
      $.comment,
    ),

    element_declaration: $ => seq(
      keyword("element"),
      field("name", $.string),
      "{",
      repeat(choice(
        $.element_property,
        $.comment,
      )),
      "}",
    ),

    relationship_declaration: $ => seq(
      keyword("relationship"),
      field("name", $.string),
      "{",
      repeat(choice(
        $.element_property,
        $.comment,
      )),
      "}",
    ),

    element_property: $ => seq(
      field("key", $.identifier),
      field("value", choice(
        $.identifier,
        $.string,
        $.number,
        $.color,
      )),
      optional($.comment),
      $._newline,
    ),

    // https://docs.structurizr.com/dsl/language#light-dark
    light_declaration: $ => seq(
      keyword("light"),
      "{",
      repeat(choice(
        $.element_declaration,
        $.relationship_declaration,
        $.comment,
      )),
      "}",
    ),

    dark_declaration: $ => seq(
      keyword("dark"),
      "{",
      repeat(choice(
        $.element_declaration,
        $.relationship_declaration,
        $.comment,
      )),
      "}",
    ),
  }
});
