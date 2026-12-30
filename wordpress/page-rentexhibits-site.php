<?php
/**
 * Template Name: Rent Exhibits Redesign (all pages)
 * Template Post Type: page, post, newsletter
 *
 * One template for every redesigned page of rentexhibitsusa.com.
 * It prints the exported body for the current URL from
 *   <theme>/rentexhibits-site/bodies/<path>.html
 * e.g.  /about-us.htm            → bodies/about-us.htm
 *       /blog-post-slug.html     → bodies/blog-post-slug.html
 *       /newsletter/april-2014/  → bodies/newsletter/april-2014.html
 *       /                        → bodies/index.html
 *
 * Install: copy this file into the active (child) theme folder and copy the export's
 * assets/ and bodies/ folders into <theme>/rentexhibits-site/. Then set the template on the
 * pages (Edit → Template → "Rent Exhibits Redesign (all pages)"), or assign it to posts with
 * a small filter on `template_include` (see README.md).
 *
 * wp_head()/wp_footer() stay in place, so the SEO plugin keeps emitting title, description,
 * canonical, Open Graph and JSON-LD exactly as today; this template only renders the body.
 * The bodies are static markup: every heading, paragraph, link and image of the current pages
 * is kept verbatim. If a body file is missing for a URL, the template falls back to the_content().
 *
 * Not run on a WordPress install yet — review on staging first.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

$rx_dir = get_stylesheet_directory() . '/rentexhibits-site';
$rx_uri = get_stylesheet_directory_uri() . '/rentexhibits-site';

$rx_path = trim( (string) wp_parse_url( home_url( add_query_arg( array() ) ), PHP_URL_PATH ), '/' );
$rx_path = $rx_path === '' ? 'index' : $rx_path;
$rx_file = preg_match( '/\.html?$/', $rx_path ) ? $rx_path : $rx_path . '.html';
$rx_body = realpath( $rx_dir . '/bodies/' . $rx_file );
$rx_ok   = $rx_body && strpos( $rx_body, realpath( $rx_dir . '/bodies' ) ) === 0 && is_readable( $rx_body );
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?> class="rx-page">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Stack+Sans+Notch:wght@700&family=Stack+Sans+Text:wght@400;600;700&display=swap">
<?php wp_head(); ?>
<?php /* After wp_head() on purpose: the page styles come after the theme's, so equal-specificity theme rules cannot win. */ ?>
<link rel="stylesheet" href="<?php echo esc_url( $rx_uri ); ?>/assets/site.css?v=1">
<script src="<?php echo esc_url( $rx_uri ); ?>/assets/site.js?v=1" defer></script>
</head>
<body <?php body_class( 'rx-page' ); ?>>
<?php wp_body_open(); ?>
<?php
if ( $rx_ok ) {
	// The body file starts with the three asset tags (for the HTML-widget route); here they are already in <head>.
	$rx_html = file_get_contents( $rx_body );
	$rx_html = preg_replace( '#^.*?(<div class="rx-home)#s', '$1', $rx_html, 1 );
	echo $rx_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- static export generated from the site's own content
} else {
	echo '<div class="rx-home rx-inner"><main id="main" class="pg"><section class="pg-main"><div class="cw"><div class="copy prose">';
	while ( have_posts() ) { the_post(); the_content(); }
	echo '</div></div></section></main></div>';
}
?>
<?php wp_footer(); ?>
</body>
</html>
