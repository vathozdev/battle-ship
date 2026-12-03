import HtmlWebpackPlugin from "html-webpack-plugin";

export default {
  entry: "./src/dom.js",

  plugins: [
    new HtmlWebpackPlugin({
      template: "./src/template.html",
    }),
  ],
};
